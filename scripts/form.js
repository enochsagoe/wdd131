const STORAGE_KEY = "reviewCount";

function updateReviewCount() {
    const count = Number(localStorage.getItem(STORAGE_KEY)) + 1;
    localStorage.setItem(STORAGE_KEY, count);
    return count;
}

const totalReviews = updateReviewCount();
const label = totalReviews === 1 ? "review" : "reviews";

document.querySelector("#review-message").textContent =
    `Your review was received. You have completed ${totalReviews} ${label} on this browser.`;

document.querySelector("#currentyear").textContent = new Date().getFullYear();
document.querySelector("#lastModified").textContent = `Last Modified: ${document.lastModified}`;