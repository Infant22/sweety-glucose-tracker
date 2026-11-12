import {
  createReading,
  deleteReading,
  getReadingsForUser,
  updateReading,
} from "../services/readingService.js";
import { validateCreateReadingInput } from "../utils/readingValidation.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createReadingHandler(req, res, next) {
  try {
    const { error, data } = validateCreateReadingInput(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const reading = await createReading({
      userId: req.user.userId,
      parsedDate: data.parsedDate,
      slot: data.slot,
      value: data.value,
    });

    return res.status(201).json({
      message: "Reading created successfully.",
      reading,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReadingsHandler(req, res, next) {
  try {
    const readings = await getReadingsForUser(req.user.userId);
    return res.status(200).json({ readings });
  } catch (error) {
    return next(error);
  }
}

export async function updateReadingHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(404).json({ error: "Reading not found." });
    }

    const { error, data } = validateCreateReadingInput(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const reading = await updateReading({
      id,
      userId: req.user.userId,
      parsedDate: data.parsedDate,
      slot: data.slot,
      value: data.value,
    });

    return res.status(200).json({
      message: "Reading updated successfully.",
      reading,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReadingHandler(req, res, next) {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ error: "Invalid reading ID." });
    }

    const deleted = await deleteReading({
      id,
      userId: req.user.userId,
    });

    return res.status(200).json({
      message: "Reading deleted successfully.",
      deletedId: deleted.id,
    });
  } catch (error) {
    return next(error);
  }
}

