const fieldService = require("../services/fieldService");

class FieldController {
  async getAllFields(req, res, next) {
    try {
      const fields = await fieldService.getFields();
      res.json({ success: true, data: fields });
    } catch (error) {
      next(error);
    }
  }

  async getFieldById(req, res, next) {
    try {
      const { id } = req.params;
      const field = await fieldService.getFieldById(id);
      if (!field) {
        return res.status(404).json({ success: false, message: "Field not found" });
      }
      res.json({ success: true, data: field });
    } catch (error) {
      next(error);
    }
  }

  async getAllTimeSlots(req, res, next) {
    try {
      const slots = await fieldService.getTimeSlots();
      res.json({ success: true, data: slots });
    } catch (error) {
      next(error);
    }
  }

  async getAvailableSlots(req, res, next) {
    try {
      const { date } = req.query;
      const availableSlots = await fieldService.getAvailableSlots(date);
      res.json({ success: true, data: availableSlots });
    } catch (error) {
      next(error);
    }
  }

  async createField(req, res, next) {
    try {
      const field = await fieldService.createField(req.body);
      res.json({ success: true, data: field });
    } catch (error) {
      next(error);
    }
  }

  async updateField(req, res, next) {
    try {
      const { id } = req.params;
      const field = await fieldService.updateField(id, req.body);
      res.json({ success: true, data: field });
    } catch (error) {
      next(error);
    }
  }

  async deleteField(req, res, next) {
    try {
      const { id } = req.params;
      await fieldService.deleteField(id);
      res.json({ success: true, message: "Deleted successfully" });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FieldController();
