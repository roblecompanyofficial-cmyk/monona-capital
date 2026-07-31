document.addEventListener("DOMContentLoaded", () => {
    setupGeneratedText();
    setupScrambleButtons();
});

function setupGeneratedText() {
    const generatedSymbols = "_+-";

    document.querySelectorAll(".generated-text").forEach((element) => {
        const originalText = element.textContent.trim();

        element.textContent = "";
        element.dataset.animated = "false";

        const characters = [...originalText].map((character) => {
            const span = document.createElement("span");

            span.dataset.character = character;
            span.textContent =
                character === " " ? "\u00A0" : generatedSymbols[0];

            element.appendChild(span);

            return span;
        });

        const observer = new IntersectionObserver(([entry]) => {
            if (
                entry.isIntersecting &&
                element.dataset.animated === "false"
            ) {
                element.dataset.animated = "true";
                animateGeneratedCharacters(
                    characters,
                    generatedSymbols
                );

                observer.unobserve(element);
            }
        }, {
            threshold: 0.4
        });

        observer.observe(element);
    });
}

function animateGeneratedCharacters(characters, symbols) {
    characters.forEach((span, index) => {
        const realCharacter = span.dataset.character;

        if (realCharacter === " ") {
            span.textContent = "\u00A0";
            return;
        }

        setTimeout(() => {
            let changes = 0;

            const interval = setInterval(() => {
                span.textContent =
                    symbols[Math.floor(Math.random() * symbols.length)];

                span.style.color =
                    Math.random() < 0.5 ? "red" : "limegreen";
                changes++;

                if (changes >= 20) {
                    clearInterval(interval);

                    span.textContent = realCharacter;
                    span.style.color = "";
                }
            }, 20);
        }, index * 35);
    });
}

function setupScrambleButtons() {
    const buttonSymbols = "!@#$%^&*()_+-=[]{}<>?/\\|01";

    document.querySelectorAll(".scramble-button").forEach((button) => {
        const normalText = button.dataset.normal || "Click Me";
        const hoverText = button.dataset.hover || "> > >";

        let animationId = null;
        let isClicked = false;
        let animationNumber = 0;

        button.textContent = normalText;

        button.addEventListener("mouseenter", () => {
            if (isClicked) return;

            scrambleButtonToText(
                button,
                hoverText,
                false,
                buttonSymbols
            );
        });

        button.addEventListener("mouseleave", () => {
            if (isClicked) return;

            scrambleButtonToText(
                button,
                normalText,
                true,
                buttonSymbols
            );
        });

        button.addEventListener("click", () => {
            isClicked = true;
            animationNumber++;

            clearInterval(animationId);
            scrambleButtonForever(button, buttonSymbols);
        });

        function scrambleButtonToText(
            element,
            targetText,
            reverse = false,
            symbols
        ) {
            animationNumber++;
            const currentAnimation = animationNumber;

            clearInterval(animationId);

            const characters = [...targetText];
            const order = characters.map((_, index) => index);

            if (reverse) {
                order.reverse();
            }

            let completedCharacters = 0;
            let frame = 0;

            animationId = setInterval(() => {
                if (
                    currentAnimation !== animationNumber ||
                    isClicked
                ) {
                    clearInterval(animationId);
                    return;
                }

                element.textContent = "";

                characters.forEach((character, index) => {
                    const span = document.createElement("span");
                    const orderPosition = order.indexOf(index);

                    if (
                        character === " " ||
                        orderPosition < completedCharacters
                    ) {
                        span.textContent =
                            character === " " ? "\u00A0" : character;
                    } else {
                        span.textContent =
                            symbols[
                                Math.floor(Math.random() * symbols.length)
                            ];

                        span.style.color = randomGray();
                    }

                    element.appendChild(span);
                });

                frame++;

                if (frame >= 3) {
                    frame = 0;
                    completedCharacters++;
                }

                if (completedCharacters > characters.length) {
                    clearInterval(animationId);
                    element.textContent = targetText;
                }
            }, 45);
        }

        function scrambleButtonForever(element, symbols) {
            clearInterval(animationId);

            animationId = setInterval(() => {
                element.textContent = "";

                for (let i = 0; i < 7; i++) {
                    const span = document.createElement("span");

                    span.textContent =
                        symbols[
                            Math.floor(Math.random() * symbols.length)
                        ];

                    span.style.color = randomGray();

                    element.appendChild(span);
                }
            }, 45);
        }
    });
}

function randomGray() {
    const brightness = Math.floor(Math.random() * 256);

    return `rgb(${brightness}, ${brightness}, ${brightness})`;
}







const signupForm = document.getElementById("signup-form");

if (signupForm) {
    const messageElement = document.getElementById("signup-message");
    const submitButton = signupForm.querySelector('button[type="submit"]');

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!signupForm.checkValidity()) {
            signupForm.reportValidity();
            return;
        }

        const originalButtonText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        messageElement.textContent = "";

        const signupData = {
            experience: document.getElementById("experience").value,
            goal: document.getElementById("goal").value,
            salary: document.getElementById("salary").value,
            age: Number(document.getElementById("age").value),
            investing: document.getElementById("investing").value,
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim().toLowerCase()
        };

        try {
            const response = await fetch("/api/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(signupData)
            });

            let result;

            try {
                result = await response.json();
            } catch {
                result = {
                    message: "The server returned an invalid response."
                };
            }

            if (!response.ok) {
                throw new Error(result.message || "Could not submit the form.");
            }

            messageElement.textContent =
                result.message || "Your form was submitted successfully.";

            signupForm.reset();
        } catch (error) {
            console.error("Signup submission failed:", error);

            messageElement.textContent =
                error.message || "Something went wrong. Please try again.";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
}