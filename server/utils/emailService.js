/**
 * Simulated Email Service
 * In production, replace this with Nodemailer logic.
 */
export const sendEmail = async (to, subject, text) => {
    console.log('\n================ EMAIL SIMULATION ================');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text}`);
    console.log('==================================================\n');
    return true;
};
