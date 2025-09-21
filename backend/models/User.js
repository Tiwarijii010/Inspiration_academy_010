import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Email is invalid'],
    },
    password: { type: String, required: true },
    confirmpassword: {
      type: String,
      required: function () {
        return this.isNew; // required only on new user creation
      },
    },
    role: {
      type: String,
      enum: ['student', 'admin', 'alphaadmin'],
      default: 'student',
    },
    className: {
      type: String,
      enum: ['8th', '9th', '10th', '11th', '12th'],
      required: function () {
        return this.role === 'student';
      },
    },
    batch: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'E'], // extendable later if needed
      default: null, // not allocated until admin assigns
    },
    isApproved: {
      type: Boolean,
      default: function () {
        return this.role === 'admin' || this.role === 'alphaadmin';
      },
    },
    completedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
  },
  { timestamps: true }
);

// Password check
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Convenience method to check if user is admin or alphaadmin
userSchema.methods.isAdmin = function () {
  return this.role === 'admin' || this.role === 'alphaadmin';
};

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Indexes
userSchema.index({ role: 1 });
userSchema.index({ className: 1, batch: 1 }); // useful for batch-wise queries

const User = mongoose.model('User', userSchema);
export default User;
