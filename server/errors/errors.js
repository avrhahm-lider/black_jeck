export function createError(status, mssage) {
    const err  = new Error()
    err. status = status
    err.message = mssage
    return err
}
