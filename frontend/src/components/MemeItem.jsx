import React from "react";

export const MemeItem = ({ meme, onEdit, onDelete }) => {
  return (
    <div className="meme-card">
      <img src={meme.imageUrl} alt={meme.title} className="meme-image" />
      <div className="meme-info">
        <div className="meme-title">{meme.title}</div>
        <div className="meme-price">{meme.price} ₽</div>
        <div className="button-group">
          <button className="edit-btn" onClick={() => onEdit(meme)}>Редактировать</button>
          <button className="delete-btn" onClick={() => onDelete(meme.id)}>Удалить</button>
        </div>
      </div>
    </div>
  );
};