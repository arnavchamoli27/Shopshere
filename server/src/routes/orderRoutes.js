import { Router } from 'express';
import {
  allOrders, cancelOrder, createOrder, getOrder, myOrders, updateOrderStatus,
} from '../controllers/orderController.js';
import { adminOnly, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/', adminOnly, allOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', adminOnly, updateOrderStatus);
export default router;
