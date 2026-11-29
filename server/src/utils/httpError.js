// An error that carries the HTTP status the error handler should answer with.
export const httpError = (status, message) => Object.assign(new Error(message), { status })
