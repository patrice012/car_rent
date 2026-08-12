/** Erreur porteuse d'un code HTTP, pour que l'errorHandler sache quoi répondre. */
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}
