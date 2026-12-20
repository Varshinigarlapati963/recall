const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/cardController');

router.use(auth);

router.get('/', c.list);

router.post(
  '/',
  [
    body('question').trim().notEmpty().withMessage('Question is required'),
    body('answer').trim().notEmpty().withMessage('Answer is required'),
    body('topic').optional().isIn(['DSA', 'OS', 'DBMS', 'HR', 'Other']).withMessage('Invalid topic'),
  ],
  validate,
  c.create
);

router.patch('/:id', c.update);
router.delete('/:id', c.remove);

router.post(
  '/:id/rate',
  [body('rating').isIn(['again', 'hard', 'good', 'easy']).withMessage('Invalid rating')],
  validate,
  c.rate
);

module.exports = router;