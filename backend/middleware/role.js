module.exports = {
  studentOnly: (req, res, next) => {
    if (req.user.role !== 'student') return res.status(403).json({ msg: 'Student access only' });
    next();
  },
  agentOnly: (req, res, next) => {
    if (req.user.role !== 'agent') return res.status(403).json({ msg: 'Agent access only' });
    next();
  }
};