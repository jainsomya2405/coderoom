import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// TypeScript interface extends Mongoose Document
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true, minlength: 8, select: false },
        // select: false — password never returned in queries by default
    },
    { timestamps: true }
);

// Hash password before save — lifecycle hook
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Instance method for password comparison
userSchema.methods.comparePassword = function (candidate: string) {
    return bcrypt.compare(candidate, this.password);
};

export const User = model<IUser>('User', userSchema);