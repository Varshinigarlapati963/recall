const Card = require('../models/Card');
const { computeNext } = require('../utils/schedule');

exports.list = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.topic) filter.topic = req.query.topic;
    if (req.query.due === 'true') filter.dueDate = { $lte: new Date() };

    const cards = await Card.find(filter).sort({ dueDate: 1 });
    res.json({ success: true, cards });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { question, answer, topic } = req.body;
    const card = await Card.create({ userId: req.user._id, question, answer, topic });
    res.status(201).json({ success: true, card });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const card = await Card.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });
    res.json({ success: true, card });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const card = await Card.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

exports.rate = async (req, res, next) => {
  try {
    const { rating } = req.body;
    const card = await Card.findOne({ _id: req.params.id, userId: req.user._id });
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

    const next_ = computeNext(card, rating);
    card.ease = next_.ease;
    card.intervalDays = next_.intervalDays;
    card.dueDate = next_.dueDate;
    card.lapses = next_.lapses;
    card.reps += 1;
    card.lastReviewedAt = new Date();

    await card.save();
    res.json({ success: true, card });
  } catch (err) {
    next(err);
  }
};