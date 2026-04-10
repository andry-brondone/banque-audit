import { Router } from 'express';
import * as retraitsController from './retraits.controller.js';
import {
  createRetraitValidator,
  updateRetraitValidator,
  idParamValidator,
} from './retraits.validator.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/',     retraitsController.getAll);
router.post('/',    createRetraitValidator, validate, retraitsController.create);
router.put('/:id',  updateRetraitValidator, validate, retraitsController.update);
router.delete('/:id', idParamValidator,     validate, retraitsController.remove);

export default router;
