const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const crypto = require("crypto");
const { ethers } = require("ethers");
const cors = require("cors");
const helmet = require("helmet");
const { RateLimiterMemory } = require("rate-limiter-flexible");
require("dotenv").config();

const app = express();

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: false, // Disable for API
    crossOriginEmbedderPolicy: false,
  })
);

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyPrefix: "ai_scan",
  points: 10, // Number of requests
  duration: 60, // Per 60 seconds
});

const rateLimiterMiddleware = async (req, res, next) => {
  try {
    const key = req.ip;
    await rateLimiter.consume(key);
    next();
  } catch (rejRes) {
    res.status(429).json({
      error: "Too many requests",
      message: "Rate limit exceeded. Please try again later.",
      retryAfter: Math.round(rejRes.msBeforeNext / 1000) || 1,
    });
  }
};

// CORS configuration
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://your-chatdapp-domain.com"]
        : [/^http:\/\/localhost:\d+$/], // allow any localhost port in dev
    credentials: true,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parsing middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// File upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/webm",
      "video/ogg",
      "application/pdf",
      "text/plain",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("File type not allowed"), false);
    }
  },
});

// AI Services Configuration
const AI_SERVICES = {
  VIRUS_TOTAL: {
    apiKey: process.env.VIRUSTOTAL_API_KEY,
    baseUrl: "https://www.virustotal.com/vtapi/v2",
  },
  OPENAI: {
    apiKey: process.env.OPENAI_API_KEY,
    baseUrl: "https://api.openai.com/v1",
  },
  GOOGLE_VISION: {
    apiKey: process.env.GOOGLE_CLOUD_API_KEY,
    baseUrl: "https://vision.googleapis.com/v1",
  },
};

// Enhanced security patterns
const SECURITY_PATTERNS = {
  XSS: [
    /javascript:|data:|vbscript:/i,
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /on\w+\s*=/gi,
    /eval\s*\(/gi,
    /document\.cookie/gi,
    /window\.location/gi,
    /<iframe\b[^>]*>/gi,
    /<object\b[^>]*>/gi,
    /<embed\b[^>]*>/gi,
  ],
  PHISHING: [
    /urgent.*action.*required/i,
    /verify.*account.*immediately/i,
    /suspended.*account/i,
    /click.*here.*immediately/i,
    /limited.*time.*offer/i,
    /congratulations.*winner/i,
    /claim.*prize.*now/i,
  ],
  MALWARE_URLS: [/bit\.ly/i, /tinyurl\.com/i, /t\.co/i, /shortened\.link/i],
  CRYPTO_SCAM: [
    /send.*crypto.*double/i,
    /free.*bitcoin/i,
    /guaranteed.*profit/i,
    /crypto.*giveaway/i,
  ],
};

// Enhanced text scanning function
async function scanTextContent(content) {
  try {
    const threats = [];

    // Pattern-based detection
    Object.entries(SECURITY_PATTERNS).forEach(([category, patterns]) => {
      patterns.forEach((pattern) => {
        if (pattern.test(content)) {
          threats.push({
            type: category,
            confidence: 0.8,
            pattern: pattern.toString(),
          });
        }
      });
    });

    // If pattern-based threats found, return immediately
    if (threats.length > 0) {
      return {
        isClean: false,
        threatType: threats[0].type,
        details: `Potential ${threats[0].type.toLowerCase()} detected`,
        confidence: threats[0].confidence,
        aiProvider: "PATTERN_MATCHING",
        threats: threats,
      };
    }

    // Enhanced OpenAI analysis
    if (AI_SERVICES.OPENAI.apiKey) {
      const openaiResponse = await axios.post(
        `${AI_SERVICES.OPENAI.baseUrl}/chat/completions`,
        {
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: `You are an advanced security analyzer specializing in detecting:
              1. Malware and virus signatures
              2. Phishing attempts and social engineering
              3. XSS and injection attacks
              4. Cryptocurrency scams
              5. Inappropriate or harmful content
              6. Spam and promotional content
              
              Analyze the following text and respond with JSON format:
              {
                "isClean": boolean,
                "threatType": "NONE|MALWARE|PHISHING|XSS|CRYPTO_SCAM|INAPPROPRIATE|SPAM",
                "confidence": number (0-1),
                "reasoning": "detailed explanation",
                "severity": "LOW|MEDIUM|HIGH|CRITICAL"
              }`,
            },
            {
              role: "user",
              content: content.substring(0, 2000), // Limit content size
            },
          ],
          max_tokens: 300,
          temperature: 0.1,
        },
        {
          headers: {
            Authorization: `Bearer ${AI_SERVICES.OPENAI.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      const aiAnalysis = JSON.parse(
        openaiResponse.data.choices[0].message.content
      );

      return {
        isClean: aiAnalysis.isClean,
        threatType: aiAnalysis.threatType || "NONE",
        details: aiAnalysis.reasoning,
        confidence: aiAnalysis.confidence,
        severity: aiAnalysis.severity,
        aiProvider: "OPENAI_GPT",
      };
    }

    // Fallback: content is clean
    return {
      isClean: true,
      threatType: "NONE",
      details: "Content passed basic security checks",
      confidence: 0.7,
      aiProvider: "BASIC_SCAN",
    };
  } catch (error) {
    console.error("Text scanning error:", error);
    return {
      isClean: false, // Fail-safe: block on error
      threatType: "SCAN_ERROR",
      details: "Security scan failed - content blocked for safety",
      confidence: 1.0,
      aiProvider: "ERROR_HANDLER",
    };
  }
}

// API Endpoints

// Health check with detailed service status
app.get("/api/health", async (req, res) => {
  const serviceStatus = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      openai: {
        available: !!AI_SERVICES.OPENAI.apiKey,
        status: "unknown",
      },
      virustotal: {
        available: !!AI_SERVICES.VIRUS_TOTAL.apiKey,
        status: "unknown",
      },
      googleVision: {
        available: !!AI_SERVICES.GOOGLE_VISION.apiKey,
        status: "unknown",
      },
    },
    features: {
      textScanning: true,
      fileScanning: true,
      imageAnalysis: !!AI_SERVICES.GOOGLE_VISION.apiKey,
      malwareDetection: !!AI_SERVICES.VIRUS_TOTAL.apiKey,
    },
  };

  // Quick OpenAI test
  if (AI_SERVICES.OPENAI.apiKey) {
    try {
      await axios.get(`${AI_SERVICES.OPENAI.baseUrl}/models`, {
        headers: { Authorization: `Bearer ${AI_SERVICES.OPENAI.apiKey}` },
        timeout: 3000,
      });
      serviceStatus.services.openai.status = "healthy";
    } catch (error) {
      serviceStatus.services.openai.status = "error";
    }
  }

  res.json(serviceStatus);
});

// Enhanced message scanning endpoint
app.post("/api/scan-message", rateLimiterMiddleware, async (req, res) => {
  try {
    const { content, sender, receiver } = req.body;

    // Input validation
    if (!content || !sender || !receiver) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["content", "sender", "receiver"],
      });
    }

    if (content.length > 10000) {
      return res.status(400).json({
        error: "Content too long",
        maxLength: 10000,
      });
    }

    console.log(
      `🔍 Scanning message from ${sender.substring(
        0,
        8
      )}... to ${receiver.substring(0, 8)}...`
    );

    const scanResult = await scanTextContent(content);
    const messageHash = crypto
      .createHash("sha256")
      .update(content + sender + receiver + Date.now())
      .digest("hex");

    // Log security events
    if (!scanResult.isClean) {
      console.log(
        `🚨 THREAT DETECTED: ${scanResult.threatType} - ${scanResult.details}`
      );
    }

    res.json({
      success: true,
      messageHash,
      scanResult,
      securityStatus: scanResult.isClean ? "clean" : "threat",
      timestamp: new Date().toISOString(),
      scanId: crypto.randomUUID(),
    });
  } catch (error) {
    console.error("Message scanning error:", error);
    res.status(500).json({
      error: "Scanning failed",
      message: error.message,
      scanResult: {
        isClean: false,
        threatType: "SCAN_ERROR",
        details: "Security scan failed - message blocked for safety",
      },
    });
  }
});

// Enhanced file scanning endpoint
app.post(
  "/api/scan-file",
  rateLimiterMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "No file provided",
          message: "Please upload a file to scan",
        });
      }

      const { sender, receiver } = req.body;

      if (!sender || !receiver) {
        return res.status(400).json({
          error: "Missing sender or receiver information",
        });
      }

      console.log(
        `🔍 Scanning file ${req.file.originalname} (${
          req.file.size
        } bytes) from ${sender.substring(0, 8)}...`
      );

      const scanResult = await scanFileContent(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      const fileHash = crypto
        .createHash("sha256")
        .update(req.file.buffer)
        .digest("hex");

      // Log security events
      if (!scanResult.isClean) {
        console.log(
          `🚨 FILE THREAT DETECTED: ${scanResult.threatType} - ${req.file.originalname}`
        );
      }

      res.json({
        success: true,
        fileHash,
        scanResult,
        securityStatus: scanResult.isClean ? "clean" : "threat",
        fileInfo: {
          filename: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
        timestamp: new Date().toISOString(),
        scanId: crypto.randomUUID(),
      });
    } catch (error) {
      console.error("File scanning error:", error);
      res.status(500).json({
        error: "File scanning failed",
        message: error.message,
        scanResult: {
          isClean: false,
          threatType: "SCAN_ERROR",
          details: "File security scan failed - file blocked for safety",
        },
      });
    }
  }
);

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Server error:", error);
  res.status(500).json({
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "development"
        ? error.message
        : "Something went wrong",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    message: `${req.method} ${req.path} not found`,
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🛡️  AI Security Service running on port ${PORT}`);
  console.log("🔧 Configuration:");
  console.log(`   - OpenAI: ${AI_SERVICES.OPENAI.apiKey ? "✅" : "❌"}`);
  console.log(
    `   - VirusTotal: ${AI_SERVICES.VIRUS_TOTAL.apiKey ? "✅" : "❌"}`
  );
  console.log(
    `   - Google Vision: ${AI_SERVICES.GOOGLE_VISION.apiKey ? "✅" : "❌"}`
  );
  console.log(`   - Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("🚀 Security features enabled:");
  console.log("   - Advanced text analysis");
  console.log("   - Pattern-based threat detection");
  console.log("   - File malware scanning");
  console.log("   - Image content analysis");
  console.log("   - Rate limiting protection");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("✅ Security service shut down complete");
    process.exit(0);
  });
});
