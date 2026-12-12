class AppError extends Error {
  public success: boolean;
  constructor(
    public statusCode: number,
    public message: string,
    public errors?: object,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
  }
}
export default AppError;
