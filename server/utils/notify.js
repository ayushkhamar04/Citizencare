const Notification = require('../models/Notification');
const { emitToUser } = require('../services/socketService');


async function notifyUser({ userId, complaintId, type, title, message }) {
  const notification = await Notification.create({
    user: userId,
    complaint: complaintId,
    type,
    title,
    message,
  });

  emitToUser(userId, 'notification', notification);
  return notification;
}

async function notifyAllAdmins({ complaintId, type, title, message }) {
 
  const User = require('../models/User');
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');

  await Promise.all(
    admins.map((admin) => notifyUser({ userId: admin._id, complaintId, type, title, message }))
  );
}

module.exports = { notifyUser, notifyAllAdmins };