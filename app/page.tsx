"use client";

import { useState, useEffect, useRef } from "react";
import Pond from "../src/components/Pond";
import LotusFlower from "../src/components/LotusFlower";
import { supabase } from "../src/lib/supabase";
import { playClick, playPlop } from "../src/lib/sounds";

interface Flower {
  id: number;
  title: string;
  category: string;
  x: number;
  z: number;
}

export default function Home() {
  const [flowers, setFlowers] = useState<Flower[]>([]);

  // Estados para Crear
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAchievement, setNewAchievement] = useState("");
  const [newCategory, setNewCategory] = useState("rosa"); // Nuevo estado
  const [isSaving, setIsSaving] = useState(false);

  // Estados para Editar/Borrar
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFlower, setEditingFlower] = useState<{
    id: number;
    title: string;
    category: string;
  } | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("rosa"); // Nuevo estado
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetchFlowers();
  }, []);

  const fetchFlowers = async () => {
    const { data, error } = await supabase
      .from("achievements")
      .select("*")
      .order("created_at", { ascending: true });
    // Si algún logro antiguo no tiene categoría, asume 'rosa' por defecto
    if (data)
      setFlowers(data.map((f) => ({ ...f, category: f.category || "rosa" })));
    if (error) console.error("Error al cargar logros:", error);
  };

  const toggleMusic = () => {
    playClick();
    if (audioRef.current) {
      if (isMusicPlaying) audioRef.current.pause();
      else {
        audioRef.current.volume = 0.3;
        audioRef.current.play();
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchievement.trim()) return;

    playClick();
    setIsSaving(true);
    const randomX = Math.floor(Math.random() * 9) - 4;
    const randomZ = Math.floor(Math.random() * 9) - 4;

    const { data, error } = await supabase
      .from("achievements")
      .insert([
        {
          title: newAchievement,
          category: newCategory,
          x: randomX,
          z: randomZ,
        },
      ])
      .select();

    if (!error && data) {
      setFlowers([...flowers, data[0]]);
      setTimeout(() => playPlop(), 100);
    }

    setNewAchievement("");
    setNewCategory("rosa");
    setIsSaving(false);
    setIsAddModalOpen(false);
  };

  const handleFlowerClick = (id: number, title: string, category: string) => {
    playClick();
    setEditingFlower({ id, title, category });
    setEditTitle(title);
    setEditCategory(category || "rosa");
    setIsEditModalOpen(true);
  };

  const handleUpdateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editingFlower) return;
    playClick();
    setIsUpdating(true);

    const { error } = await supabase
      .from("achievements")
      .update({
        title: editTitle,
        category: editCategory,
      })
      .eq("id", editingFlower.id);

    if (!error) {
      setFlowers(
        flowers.map((f) =>
          f.id === editingFlower.id
            ? { ...f, title: editTitle, category: editCategory }
            : f,
        ),
      );
      setIsEditModalOpen(false);
      playPlop();
    }
    setIsUpdating(false);
  };

  const handleDeleteAchievement = async () => {
    if (!editingFlower) return;
    playClick();
    setIsDeleting(true);

    const { error } = await supabase
      .from("achievements")
      .delete()
      .eq("id", editingFlower.id);

    if (!error) {
      setFlowers(flowers.filter((f) => f.id !== editingFlower.id));
      setIsEditModalOpen(false);
    }
    setIsDeleting(false);
  };

  return (
    <main
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "#FFF8E1",
        fontFamily: "sans-serif",
      }}
    >
      <audio ref={audioRef} src="/zen.mp3" loop />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
        }}
      >
        <Pond>
          {flowers.map((flower) => (
            <LotusFlower
              key={flower.id}
              id={flower.id}
              gridX={flower.x}
              gridZ={flower.z}
              title={flower.title}
              category={flower.category}
              onFlowerClick={handleFlowerClick}
            />
          ))}
        </Pond>
      </div>

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 10,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "3rem 0",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "2rem",
            right: "2rem",
            pointerEvents: "auto",
          }}
        >
          <button
            onClick={toggleMusic}
            style={{
              backgroundColor: isMusicPlaying
                ? "#4CAF50"
                : "rgba(255, 248, 225, 0.8)",
              color: isMusicPlaying ? "white" : "#795548",
              border: isMusicPlaying ? "none" : "2px solid #D7CCC8",
              width: "50px",
              height: "50px",
              borderRadius: "50%",
              fontSize: "1.5rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              transition: "all 0.3s ease",
            }}
            title={isMusicPlaying ? "Pausar música" : "Reproducir música"}
          >
            {isMusicPlaying ? "🔊" : "🔇"}
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "bold",
              color: "#4CAF50",
              margin: 0,
              textShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            Tu refugio de victorias
          </h1>
          <p
            style={{
              marginTop: "0.5rem",
              fontSize: "1.125rem",
              color: "#795548",
              backgroundColor: "rgba(255, 248, 225, 0.7)",
              padding: "0.25rem 1rem",
              borderRadius: "9999px",
            }}
          >
            Planta un logro hoy
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            pointerEvents: "auto",
            paddingBottom: "2rem",
          }}
        >
          <button
            onClick={() => {
              playClick();
              setIsAddModalOpen(true);
            }}
            style={{
              backgroundColor: "#4CAF50",
              color: "white",
              padding: "1rem 2.5rem",
              borderRadius: "9999px",
              fontWeight: "bold",
              fontSize: "1.25rem",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 10px 15px -3px rgba(76, 175, 80, 0.4)",
            }}
          >
            + Registrar Logro
          </button>
        </div>
      </div>

      {/* MODAL CREAR CON SELECTOR */}
      {isAddModalOpen && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              backgroundColor: "#FFF8E1",
              padding: "2rem",
              borderRadius: "1.5rem",
              width: "90%",
              maxWidth: "400px",
              pointerEvents: "auto",
              border: "1px solid #FFECB3",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#4E342E",
                marginTop: 0,
                marginBottom: "0.5rem",
              }}
            >
              Nuevo Logro
            </h2>

            <form onSubmit={handleAddAchievement}>
              <input
                type="text"
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                placeholder="Ej. Terminé mi proyecto..."
                autoFocus
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  border: "2px solid #D7CCC8",
                  outline: "none",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                  fontSize: "1rem",
                }}
              />

              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  border: "2px solid #D7CCC8",
                  outline: "none",
                  marginBottom: "1.5rem",
                  fontSize: "1rem",
                  backgroundColor: "white",
                  color: "#4E342E",
                  cursor: "pointer",
                }}
              >
                <option value="rosa">🌸 Vida Personal & Hogar</option>{" "}
                <option value="azul">📚 Medicina & Estudio</option>{" "}
                <option value="dorado">🩺 Prácticas & Proyectos</option>
              </select>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "1rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setIsAddModalOpen(false);
                  }}
                  disabled={isSaving}
                  style={{
                    backgroundColor: "transparent",
                    border: "none",
                    color: "#795548",
                    fontWeight: "bold",
                    cursor: isSaving ? "wait" : "pointer",
                    padding: "0.5rem 1rem",
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!newAchievement.trim() || isSaving}
                  style={{
                    backgroundColor:
                      newAchievement.trim() && !isSaving
                        ? "#4CAF50"
                        : "#A5D6A7",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1.5rem",
                    borderRadius: "0.75rem",
                    fontWeight: "bold",
                    cursor:
                      newAchievement.trim() && !isSaving
                        ? "pointer"
                        : "not-allowed",
                  }}
                >
                  {isSaving ? "Plantando..." : "Plantar Loto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CON SELECTOR */}
      {isEditModalOpen && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              backgroundColor: "#FFF8E1",
              padding: "2rem",
              borderRadius: "1.5rem",
              width: "90%",
              maxWidth: "400px",
              pointerEvents: "auto",
              border: "1px solid #FFECB3",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#4E342E",
                marginTop: 0,
                marginBottom: "0.5rem",
              }}
            >
              Gestionar Logro
            </h2>
            <form onSubmit={handleUpdateAchievement}>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  border: "2px solid #D7CCC8",
                  outline: "none",
                  marginBottom: "1rem",
                  boxSizing: "border-box",
                  fontSize: "1rem",
                }}
              />

              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  border: "2px solid #D7CCC8",
                  outline: "none",
                  marginBottom: "1.5rem",
                  fontSize: "1rem",
                  backgroundColor: "white",
                  color: "#4E342E",
                  cursor: "pointer",
                }}
              >
                <option value="rosa">🌸 Vida Personal & Hogar</option>{" "}
                <option value="azul">📚 Medicina & Estudio</option>{" "}
                <option value="dorado">🩺 Prácticas & Proyectos</option>
              </select>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  onClick={handleDeleteAchievement}
                  disabled={isDeleting || isUpdating}
                  style={{
                    backgroundColor: "#EF5350",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1rem",
                    borderRadius: "0.75rem",
                    fontWeight: "bold",
                    cursor: isDeleting || isUpdating ? "wait" : "pointer",
                  }}
                >
                  {isDeleting ? "Borrando..." : "Eliminar"}
                </button>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setIsEditModalOpen(false);
                    }}
                    disabled={isDeleting || isUpdating}
                    style={{
                      backgroundColor: "transparent",
                      border: "none",
                      color: "#795548",
                      fontWeight: "bold",
                      cursor: isDeleting || isUpdating ? "wait" : "pointer",
                      padding: "0.5rem 1rem",
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!editTitle.trim() || isUpdating || isDeleting}
                    style={{
                      backgroundColor:
                        editTitle.trim() && !isUpdating ? "#4CAF50" : "#A5D6A7",
                      color: "white",
                      border: "none",
                      padding: "0.5rem 1.5rem",
                      borderRadius: "0.75rem",
                      fontWeight: "bold",
                      cursor:
                        editTitle.trim() && !isUpdating
                          ? "pointer"
                          : "not-allowed",
                    }}
                  >
                    {isUpdating ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
