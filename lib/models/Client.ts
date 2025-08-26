import mongoose from 'mongoose';

const ClientSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  useCase: {
    type: String,
    required: false,
  },
  webhookUrl: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['voice', 'chat', 'hybrid', 'multimodal', 'chat-image'],
    required: true,
  },
  branding: {
    logo: String,
    primaryColor: {
      type: String,
      default: '#3b82f6',
    },
    secondaryColor: {
      type: String,
      default: '#1e40af',
    },
    backgroundColor: {
      type: String,
      default: '#ffffff',
    },
    textColor: {
      type: String,
      default: '#000000',
    },
    botMessageColor: {
      type: String,
      default: '#f3f4f6',
    },
    userMessageColor: {
      type: String,
      default: '#3b82f6',
    },
    borderRadius: {
      type: String,
      default: '8px',
    },
    fontFamily: {
      type: String,
      default: 'Inter, sans-serif',
    },
    customCSS: String,
    welcomeMessage: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Client || mongoose.model('Client', ClientSchema);
