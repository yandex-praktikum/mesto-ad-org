import { deleteCardFromServer } from "./api.js";

export const likeCard = (likeButton) => {
  likeButton.classList.toggle("card__like-button_is-active");
};

export const setLikeCount = (cardElement, count) => {
  cardElement.querySelector(".card__like-count").textContent = count;
};

// export const deleteCard = (cardElement) => {
//   cardElement.remove();
// };

export const deleteCard = (cardElement, cardId) => {
  deleteCardFromServer(cardId)
    .then(() => {
      cardElement.remove();
    })
    .catch((err) => {
      console.log(err);
    });
};

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data,
  { onPreviewPicture, onLikeIcon, onDeleteCard, userId }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  if (data.owner._id !== userId) {
  deleteButton.remove();
}
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardImage.onerror = () => {
  console.log("Image failed to load:", data.link);
};
  cardElement.querySelector(".card__title").textContent = data.name;

  setLikeCount(cardElement, data.likes.length);

  const isLiked = data.likes.some((like) => like._id === userId);
  likeCard(likeButton, isLiked);

  if (onLikeIcon) {
    likeButton.addEventListener("click", () => onLikeIcon(likeButton, cardElement, data._id));
  }

  if (onDeleteCard) {
    deleteButton.addEventListener("click", () => onDeleteCard(cardElement,data._id));
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({name: data.name, link: data.link}));
  }

  return cardElement;
};
