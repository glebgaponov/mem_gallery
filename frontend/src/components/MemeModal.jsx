import React, { useState, useEffect } from "react";

export const MemeModal = ({ isOpen, onClose, onSave, meme }) => {
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (meme) {
      setTitle(meme.title);
      setImageUrl(meme.imageUrl);
      setPrice(meme.price);
    } else {
      setTitle("");
      setImageUrl("");
      setPrice("");
    }
  }, [meme]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim() || price === "") return;
    onSave({ title: title.trim(), imageUrl: imageUrl.trim(), price: Number(price) });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{meme ? "Редактировать мем" : "Добавить мем"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Название мема"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="url"
            placeholder="URL изображения"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Цена (₽)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <div className="modal-buttons">
            <button type="submit">Сохранить</button>
            <button type="button" onClick={onClose}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  );
};