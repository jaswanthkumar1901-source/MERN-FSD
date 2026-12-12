const errorMiddleware = (err, req, res, next) => {

    if (res.headersSent) return next(err);

    if (err.code === 11000) {

        return res.status(409).json({
            success: false,
            message: "Email already exists"
        });

    }

    if (err.name === "ValidationError") {

        const errors = Object.values(err.errors).map(
            error => error.message
        );

        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors
        });

    }

    if (err.name === "CastError") {

        return res.status(400).json({
            success: false,
            message: "Invalid field value or ID"
        });

    }

    if (err.type === "entity.parse.failed") {

        return res.status(400).json({
            success: false,
            message: "Invalid JSON body"
        });

    }

    const statusCode = Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode <= 599
        ? err.statusCode : 500;

    const response = {
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : err.message
    };

    if (Array.isArray(err.errors) && statusCode < 500) {
        response.errors = err.errors;
    }

    if (statusCode >= 500) {
        console.error("Unexpected request error:", err.name);
    }

    return res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
