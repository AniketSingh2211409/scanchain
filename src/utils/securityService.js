const SECURITY_API_URL = "http://localhost:5000/api";

export class SecurityService {
  static async scanMessage(content, sender, receiver) {
    try {
      const response = await fetch(`${SECURITY_API_URL}/scan-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          sender,
          receiver,
        }),
      });

      if (!response.ok) {
        throw new Error("Security scan failed");
      }

      return await response.json();
    } catch (error) {
      console.error("Message security scan error:", error);
      // Fail-safe: block suspicious content by default
      return {
        success: false,
        scanResult: {
          isClean: false,
          threatType: "SCAN_ERROR",
          details: "Security scan unavailable - message blocked for safety",
          aiProvider: "FAILSAFE",
        },
        securityStatus: "threat",
      };
    }
  }

  static async scanFile(file, sender, receiver) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("sender", sender);
      formData.append("receiver", receiver);

      const response = await fetch(`${SECURITY_API_URL}/scan-file`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("File security scan failed");
      }

      return await response.json();
    } catch (error) {
      console.error("File security scan error:", error);
      return {
        success: false,
        scanResult: {
          isClean: false,
          threatType: "SCAN_ERROR",
          details: "File security scan unavailable - file blocked for safety",
          aiProvider: "FAILSAFE",
        },
        securityStatus: "threat",
      };
    }
  }

  static async checkServiceHealth() {
    try {
      const response = await fetch(`${SECURITY_API_URL}/health`);
      return await response.json();
    } catch (error) {
      console.error("Security service health check failed:", error);
      return { status: "unhealthy" };
    }
  }

  static formatThreatMessage(threatType, details) {
    const threatMessages = {
      MALWARE_DETECTED: "🦠 Malware detected in the content",
      XSS_INJECTION: "⚠️ Potentially malicious script detected",
      INAPPROPRIATE_CONTENT: "🚫 Inappropriate content detected",
      MALICIOUS_TEXT_IN_IMAGE: "📸 Malicious text found in image",
      PHISHING: "🎣 Phishing attempt detected",
      SPAM: "📧 Spam content detected",
      SCAN_ERROR: "❌ Security scan failed",
    };

    return threatMessages[threatType] || "⚠️ Security threat detected";
  }
}
