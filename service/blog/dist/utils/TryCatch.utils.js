const TryCatch = (fn) => {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        }
        catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ message: error.message });
            }
            else {
                res.status(500).json({ message: "An unknown error occurred." });
            }
        }
    };
};
export default TryCatch;
//# sourceMappingURL=TryCatch.utils.js.map