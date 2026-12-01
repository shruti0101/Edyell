import mongoose from "mongoose";

const NavigationSettingsSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "navbar",
    },
    links: [
      {
        label: {
          type: String,
          required: true,
          trim: true,
        },
        href: {
          type: String,
          required: true,
          trim: true,
        },
        enabled: {
          type: Boolean,
          default: true,
        },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.models.NavigationSettings ||
  mongoose.model("NavigationSettings", NavigationSettingsSchema);
