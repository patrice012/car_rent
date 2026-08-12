import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email?: string;
  telephone?: string;
  motDePasseHash: string;
  nom: string;
  role: 'client' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true, // plusieurs documents peuvent avoir email absent
    },
    telephone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    motDePasseHash: {
      type: String,
      required: true,
    },
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['client', 'admin'],
      default: 'client',
    },
  },
  { timestamps: true },
);

// Email OU téléphone : au moins un des deux est requis pour s'identifier.
UserSchema.pre('validate', function (next) {
  const user = this as unknown as IUser;
  if (!user.email && !user.telephone) {
    next(new Error('Un email ou un numéro de téléphone est requis'));
    return;
  }
  next();
});

export default mongoose.model<IUser>('User', UserSchema);
