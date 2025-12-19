// utils/sendgrid.js
// import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';
import nodemailer from "nodemailer";
dotenv.config();

// Set your API key from environment variables (not hardcoded!)
// sgMail.setApiKey(process.env.SENDGRID_API_KEY)

// const sendEmail = (email, otp) => {
//   const msg = {
//     to: email,
//     from: {
//       email: 'indanyana1@gmail.com',
//       name: 'Adrore Support',
//     },
//     subject: 'Your OTP Code',
//     text: `Your One-Time Password (OTP) is: ${otp}`,
//     html: `
//       <div style="font-family: Arial, sans-serif; font-size: 16px;">
//         <p>Hello,</p>
//         <p>Your One-Time Password (OTP) is:</p>
//         <h2>${otp}</h2>
//         <p>This code is valid for the next 10 minutes. Please do not share it with anyone.</p>
//         <p>Best regards,<br>Adrore Team</p>
//       </div>
//     `,
//   };

//   return sgMail
//     .send(msg)
//     .then((response) => {
//       console.log('OTP has been sended into your email')
//       console.log("Status Code : ",response[0].statusCode)
//       console.log("Header : ",response[0].headers)
//     })
//     .catch((error) => console.error('Error sending email:', error));
// };

// export default sendEmail;

export async function sendEmail(email, otp) {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      },
    });

    const mailOptions = {
      from: `"AutoClick Team" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Your OTP for Verification",
      text: `Hello,

Your OTP for verification is: ${otp}

This OTP is valid for 5 minutes.

Do not share this OTP with anyone.

Regards,
AutoClick Team`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return false;
  }
}

export async function forgetPassword(email, resetLink) {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      },
    });

    // Email message
    const mailOptions = {
      from: `"AutoClick Team" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Password Reset Request",
      html: `
        <h2>Password Reset</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}" target="_blank">
          Reset Password
        </a>
        <p>This link expires in 15 minutes.</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return false;
  }
}