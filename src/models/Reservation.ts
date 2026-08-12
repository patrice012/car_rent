import mongoose, { Schema, Document, Types } from 'mongoose';

export type StatutReservation = 'en_attente' | 'confirmee' | 'annulee' | 'terminee' | 'no_show';
export type StatutPaiement = 'en_attente' | 'paye' | 'echoue';
export type MoyenPaiement = 'tmoney' | 'flooz' | 'carte' | 'especes';

export interface IOptionReservee {
  id: string;
  label: string;
  prix: number;
  parJour: boolean;
  montant: number;
}

export interface IReservation extends Document {
  ref: string;
  clientId: Types.ObjectId;
  vehiculeId: Types.ObjectId;
  agence: string;
  depart: Date;
  retour: Date;
  jours: number;
  options: IOptionReservee[];
  total: number;
  moyenPaiement: MoyenPaiement;
  statutPaiement: StatutPaiement;
  statut: StatutReservation;
  createdAt: Date;
  updatedAt: Date;
}

const OptionReserveeSchema = new Schema<IOptionReservee>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    prix: { type: Number, required: true },
    parJour: { type: Boolean, required: true },
    montant: { type: Number, required: true },
  },
  { _id: false },
);

const ReservationSchema: Schema = new Schema(
  {
    ref: { type: String, required: true, unique: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    vehiculeId: { type: Schema.Types.ObjectId, ref: 'Vehicule', required: true, index: true },
    agence: { type: String, required: true },
    depart: { type: Date, required: true },
    retour: { type: Date, required: true },
    jours: { type: Number, required: true },
    options: { type: [OptionReserveeSchema], default: [] },
    total: { type: Number, required: true },
    moyenPaiement: { type: String, enum: ['tmoney', 'flooz', 'carte', 'especes'], required: true },
    statutPaiement: { type: String, enum: ['en_attente', 'paye', 'echoue'], default: 'en_attente' },
    statut: {
      type: String,
      enum: ['en_attente', 'confirmee', 'annulee', 'terminee', 'no_show'],
      default: 'confirmee',
    },
  },
  { timestamps: true },
);

export default mongoose.model<IReservation>('Reservation', ReservationSchema);
