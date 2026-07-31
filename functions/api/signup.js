const ALLOWED_EXPERIENCE = new Set([
    "none",
    "1-2-years",
    "3-9-years",
    "10-plus-years"
]);

const ALLOWED_GOALS = new Set([
    "speculative",
    "hedging",
    "income",
    "aggressive"
]);

const ALLOWED_MONEY_RANGES = new Set([
    "0-10000",
    "10001-50000",
    "50001-100000",
    "100001-500000",
    "500000-plus"
]);

function jsonResponse(data, status = 200) {
    return Response.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store"
        }
    });
}

export async function onRequestPost(context) {
    try {
        const contentType = context.request.headers.get("Content-Type") || "";

        if (!contentType.includes("application/json")) {
            return jsonResponse(
                { message: "The request must contain JSON." },
                415
            );
        }

        let data;

        try {
            data = await context.request.json();
        } catch {
            return jsonResponse(
                { message: "The submitted JSON is invalid." },
                400
            );
        }

        const experience = String(data.experience || "").trim();
        const goal = String(data.goal || "").trim();
        const salary = String(data.salary || "").trim();
        const investing = String(data.investing || "").trim();
        const name = String(data.name || "").trim();
        const email = String(data.email || "").trim().toLowerCase();
        const age = Number(data.age);

        if (!ALLOWED_EXPERIENCE.has(experience)) {
            return jsonResponse(
                { message: "Select a valid experience level." },
                400
            );
        }

        if (!ALLOWED_GOALS.has(goal)) {
            return jsonResponse(
                { message: "Select a valid trading goal." },
                400
            );
        }

        if (!ALLOWED_MONEY_RANGES.has(salary)) {
            return jsonResponse(
                { message: "Select a valid income range." },
                400
            );
        }

        if (!ALLOWED_MONEY_RANGES.has(investing)) {
            return jsonResponse(
                { message: "Select a valid investment amount." },
                400
            );
        }

        if (!Number.isInteger(age) || age < 18 || age > 120) {
            return jsonResponse(
                { message: "Enter a valid age." },
                400
            );
        }

        if (name.length < 2 || name.length > 100) {
            return jsonResponse(
                { message: "Enter a valid name." },
                400
            );
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            email.length > 254 ||
            !emailPattern.test(email)
        ) {
            return jsonResponse(
                { message: "Enter a valid email address." },
                400
            );
        }

        await context.env.DB
            .prepare(`
                INSERT INTO signup_submissions (
                    experience,
                    goal,
                    salary,
                    age,
                    investing,
                    name,
                    email
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `)
            .bind(
                experience,
                goal,
                salary,
                age,
                investing,
                name,
                email
            )
            .run();

        return jsonResponse(
            {
                success: true,
                message: "Your form was submitted successfully."
            },
            201
        );
    } catch (error) {
        console.error("Database insertion failed:", error);

        return jsonResponse(
            {
                success: false,
                message: "The server could not save your submission."
            },
            500
        );
    }
}

export function onRequest(context) {
    return jsonResponse(
        { message: "Method not allowed." },
        405
    );
}