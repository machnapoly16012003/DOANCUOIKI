const fieldRepository = require("../repositories/fieldRepository");

class FieldService {
  async getFields() {
    const fields = await fieldRepository.getAllFields();
    return fields.map(f => ({
      ...f,
      pricePerHour: f.price_per_hour,
      imageUrl: f.image_url || 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&q=80&w=800'
    }));
  }

  async getFieldById(id) {
    const field = await fieldRepository.getFieldById(id);
    if (field) {
      field.pricePerHour = field.price_per_hour;
      field.imageUrl = field.image_url || 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&q=80&w=800';
    }
    return field;
  }

  async getTimeSlots() {
    return await fieldRepository.getAllTimeSlots();
  }

  async getAvailableSlots(date) {
    if (!date) {
      throw { statusCode: 400, message: "Date parameter is required" };
    }
    // format date validation (simple)
    if (isNaN(Date.parse(date))) {
      throw { statusCode: 400, message: "Invalid date format" };
    }
    return await fieldRepository.getAvailableSlotsByDate(date);
  }

  async createField(data) {
    return await fieldRepository.createField(data);
  }

  async updateField(id, data) {
    return await fieldRepository.updateField(id, data);
  }

  async deleteField(id) {
    return await fieldRepository.deleteField(id);
  }
}

module.exports = new FieldService();
