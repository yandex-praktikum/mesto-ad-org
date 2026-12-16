/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/
import { enableValidation, clearValidation } from "./components/validation.js";
import { getUserInfo, getCardList, setUserInfo,addCard, deleteCardFromServer,setUserAvatar, changeLikeCardStatus} from "./components/api.js";
//import { initialCards } from "./cards.js";
import { createCardElement, deleteCard, likeCard , setLikeCount,} from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";



const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

enableValidation(validationSettings);

// DOM узлы
const logo = document.querySelector(".logo");
const infoModalWindow = document.querySelector(".popup_type_info");
const infoModalTitle = infoModalWindow.querySelector(".popup__title");
const infoModalInfo = infoModalWindow.querySelector(".popup__info");
const infoModalText = infoModalWindow.querySelector(".popup__text");
const infoModalList = infoModalWindow.querySelector(".popup__list");

const infoDefinitionTemplate = document.querySelector(
  "#popup-info-definition-template"
);
const infoUserPreviewTemplate = document.querySelector(
  "#popup-info-user-preview-template"
);

const addInfoItem = (term, description) => {
  const infoItem = infoDefinitionTemplate.content
    .querySelector(".popup__info-item")
    .cloneNode(true);

  infoItem.querySelector(".popup__info-term").textContent = term;
  infoItem.querySelector(".popup__info-description").textContent = description;

  infoModalInfo.append(infoItem);
};

const calculateCardStatistics = (cards) => {
  const uniqueUsers = new Set();
  const likesByUser = {};

  let totalLikes = 0;

  cards.forEach((card) => {
    uniqueUsers.add(card.owner._id);

    totalLikes += card.likes.length;

    card.likes.forEach((like) => {
      if (!likesByUser[like._id]) {
        likesByUser[like._id] = {
          name: like.name,
          count: 0,
        };
      }

      likesByUser[like._id].count++;
    });
  });

  const champion = Object.values(likesByUser).sort(
    (a, b) => b.count - a.count
  )[0];

  const popularCards = [...cards]
    .sort((a, b) => b.likes.length - a.likes.length)
    .slice(0, 3);

  return {
    totalUsers: uniqueUsers.size,
    totalLikes,
    champion,
    popularCards,
  };
};

const renderCardStatistics = (cards) => {
  const statistics = calculateCardStatistics(cards);

  infoModalInfo.innerHTML = "";
  infoModalList.innerHTML = "";

  infoModalTitle.textContent = "Статистика карточек";
  infoModalText.textContent = "Три самые популярные карточки";

  addInfoItem("Всего пользователей:", statistics.totalUsers);
  addInfoItem("Всего лайков:", statistics.totalLikes);

if (statistics.champion) {
  addInfoItem(
    "Максимально лайков от одного пользователя:",
    statistics.champion.count
  );

  addInfoItem(
    "Чемпион лайков:",
    statistics.champion.name
  );
} else {
  addInfoItem("Максимально лайков от одного пользователя:", 0);
  addInfoItem("Чемпион лайков:", "Пока нет");
}

  statistics.popularCards.forEach((card) => {
    const listItem = infoUserPreviewTemplate.content
      .querySelector(".popup__list-item")
      .cloneNode(true);

    listItem.textContent = card.name;
    infoModalList.append(listItem);
  });
};

const handleLogoClick = () => {
  getCardList()
    .then((cards) => {
      renderCardStatistics(cards);
      openModalWindow(infoModalWindow);
    })
    .catch((err) => {
      console.log(err);
    });
};

const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

// const handleProfileFormSubmit = (evt) => {
//   evt.preventDefault();
//   profileTitle.textContent = profileTitleInput.value;
//   profileDescription.textContent = profileDescriptionInput.value;
//   closeModalWindow(profileFormModalWindow);
// };

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();

  const submitButton = profileForm.querySelector(".popup__button");
  const initialButtonText = submitButton.textContent;

  submitButton.textContent = "Сохранение...";
  submitButton.disabled = true;

  setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      submitButton.textContent = initialButtonText;
      submitButton.disabled = false;
      closeModalWindow(profileFormModalWindow);
    })
    .catch((err) => {
       submitButton.textContent = initialButtonText;
       submitButton.disabled = false;
      console.log(err);
    });
};

// const handleAvatarFromSubmit = (evt) => {
//   evt.preventDefault();
//   profileAvatar.style.backgroundImage = `url(${avatarInput.value})`;

//    avatarForm.reset();
//   clearValidation(avatarForm, validationSettings);

//   closeModalWindow(avatarFormModalWindow);
// };
const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();

  const submitButton = avatarForm.querySelector(".popup__button");
  const initialButtonText = submitButton.textContent;

  submitButton.textContent = "Сохранение...";
  submitButton.disabled = true;

  setUserAvatar(avatarInput.value)
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;

      avatarForm.reset();
      clearValidation(avatarForm, validationSettings);

      submitButton.textContent = initialButtonText;
      submitButton.disabled = false;

      closeModalWindow(avatarFormModalWindow);
    })
    .catch((err) => {
      submitButton.textContent = initialButtonText;
      submitButton.disabled = false;
      console.log(err);
    });
};

// const handleCardFormSubmit = (evt) => {
//   evt.preventDefault();
//   placesWrap.prepend(
//     createCardElement(
//       {
//         name: cardNameInput.value,
//         link: cardLinkInput.value,
//       },
//       {
//         onPreviewPicture: handlePreviewPicture,
//         onLikeIcon: likeCard,
//         onDeleteCard: deleteCard,
//       }
//     )
//   );

  

//   cardForm.reset();
// clearValidation(cardForm, validationSettings);

//   closeModalWindow(cardFormModalWindow);
// };

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
 
  const submitButton = cardForm.querySelector(".popup__button");
  const initialButtonText = submitButton.textContent;

  submitButton.textContent = "Создание...";
  submitButton.disabled = true;

  addCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
    
  })
    .then((cardData) => {
      placesWrap.prepend(
        createCardElement(cardData, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLikeCardClick,
          onDeleteCard: deleteCard,
          userId: cardData.owner._id,
        })
      );

      cardForm.reset();
      clearValidation(cardForm, validationSettings);

      submitButton.textContent = initialButtonText;
      submitButton.disabled = false;

      closeModalWindow(cardFormModalWindow);
    })
    .catch((err) => {
      submitButton.textContent = initialButtonText;
      submitButton.disabled = false;
      console.log(err);
    });
};

const handleLikeCardClick = (likeButton, cardElement, cardId) => {
  const isLiked = likeButton.classList.contains(
    "card__like-button_is-active"
  );

  changeLikeCardStatus(cardId, isLiked)
    .then((cardData) => {
      likeCard(likeButton, !isLiked);
      setLikeCount(cardElement, cardData.likes.length);
    })
    .catch((err) => {
      console.log(err);
    });
};

// EventListeners
profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);

logo.addEventListener("click", handleLogoClick);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;

   clearValidation(profileForm, validationSettings);

  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

// // отображение карточек
// initialCards.forEach((data) => {
//   placesWrap.append(
//     createCardElement(data, {
//       onPreviewPicture: handlePreviewPicture,
//       onLikeIcon: likeCard,
//       onDeleteCard: deleteCard,
//     })
//   );
// });

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    profileTitle.textContent = userData.name;
    const userId = userData._id;
    profileDescription.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;

    cards.forEach((data) => {
      placesWrap.append(
        createCardElement(data, {
          onPreviewPicture: handlePreviewPicture,
          onLikeIcon: handleLikeCardClick,
          onDeleteCard: deleteCard,
          userId: userId,
        })
      );
    });
  })
  .catch((err) => {
    console.log(err);
  });

  