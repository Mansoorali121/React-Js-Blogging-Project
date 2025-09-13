const express = require('express');
const router = express.Router();

// POST /api/contact - Send contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message, requestType, userId, currentRole } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please fill in all required fields' 
      });
    }

    // For now, we'll just log the contact form submission
    // In a real application, you'd save to database and/or send email
    console.log('Contact Form Submission:', {
      name,
      email,
      subject,
      message,
      requestType,
      userId,
      currentRole,
      timestamp: new Date().toISOString()
    });

    // Simulate different handling based on request type
    let responseMessage = 'Thank you for contacting us. We\'ll get back to you soon.';
    
    if (requestType === 'role-upgrade') {
      responseMessage = 'Your request for account upgrade has been submitted to our administrators. We\'ll review your request and get back to you within 24-48 hours.';
      console.log(`ROLE UPGRADE REQUEST: User ${name} (${email}) requesting upgrade from ${currentRole} to writer`);
    }

    res.status(200).json({
      success: true,
      message: responseMessage
    });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send message. Please try again later.' 
    });
  }
});

module.exports = router;
