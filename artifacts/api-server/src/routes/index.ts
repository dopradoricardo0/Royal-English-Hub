import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import lessonsRouter from "./lessons";
import flashcardsRouter from "./flashcards";
import progressRouter from "./progress";
import simulationsRouter from "./simulations";
import gamesRouter from "./games";
import gospelRouter from "./gospel";
import kidsRouter from "./kids";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(lessonsRouter);
router.use(flashcardsRouter);
router.use(progressRouter);
router.use(simulationsRouter);
router.use(gamesRouter);
router.use(gospelRouter);
router.use(kidsRouter);
router.use(dashboardRouter);

export default router;
