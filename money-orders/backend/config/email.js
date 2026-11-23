const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
   host: process.env.SMTP_HOST,
   port: process.env.SMTP_PORT,
   secure: false,
   greetingTimeout: 60000,
});

module.exports = transporter;