import React, { useState, useEffect } from "react";
import { api } from "../api";
import { MemeItem } from "../components/MemeItem";
import { MemeModal } from "../components/MemeModal";

export const MemesPage = () => {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeme, setEditingMeme] = useState(null);

  const loadMemes = async () => {
    try {
      const data = await api.getMemes();
      setMemes(data);
    } catch (error) {
      console.error("Ошибка загрузки:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemes();
  }, []);

  const handleCreate = async (newMeme) => {
    try {
      const created = await api.createMeme(newMeme);
      setMemes([...memes, created]);
    } catch (error) {
      console.error("Ошибка создания:", error);
      alert("Не удалось создать мем");
    }
  };

  const handleUpdate = async (updatedMeme) => {
    try {
      const result = await api.updateMeme(editingMeme.id, updatedMeme);
      setMemes(memes.map(m => m.id === editingMeme.id ? result : m));
      setEditingMeme(null);
    } catch (error) {
      console.error("Ошибка обновления:", error);
      alert("Не удалось обновить мем");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить мем?")) return;
    try {
      await api.deleteMeme(id);
      setMemes(memes.filter(m => m.id !== id));
    } catch (error) {
      console.error("Ошибка удаления:", error);
      alert("Не удалось удалить мем");
    }
  };

  const openEditModal = (meme) => {
    setEditingMeme(meme);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingMeme(null);
  };

  const handleSave = (data) => {
    if (editingMeme) {
      handleUpdate(data);
    } else {
      handleCreate(data);
    }
    closeModal();
  };

  if (loading) return <div style={{ textAlign: "center", marginTop: 50 }}>Загрузка...</div>;

  return (
    <div className="app">
      <h1> Картинная галерея <br/> народного-мем искусства</h1>
      <button className="add-button" onClick={() => setModalOpen(true)}>+ Добавить мем</button>
      <div className="memes-grid">
        {memes.length === 0 ? (
          <p style={{ textAlign: "center", gridColumn: "1/-1" }}>Нет мемов. Добавьте первый!</p>
        ) : (
          memes.map(meme => (
            <MemeItem
              key={meme.id}
              meme={meme}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
      <MemeModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        meme={editingMeme}
      />
    </div>
  );
};