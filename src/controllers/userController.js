import User from "../models/User.js";
import { AppError } from "../utils/appError.js";
import { pickUserFields } from "../utils/pickUserFields.js";

export async function getProfile(req, res) {
  return res.json({ user: pickUserFields(req.user) });
}

export async function updateProfile(req, res) {
  const { name, address } = req.body;

  if (!name?.trim()) {
    throw new AppError("Name is required", 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      name: name.trim(),
      address: address?.trim() || ""
    },
    { new: true }
  ).select("-password");

  return res.json({ user: pickUserFields(user) });
}
