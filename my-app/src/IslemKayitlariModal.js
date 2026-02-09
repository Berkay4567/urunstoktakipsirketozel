import React, { useEffect, useState } from "react";
import "./App.css";

const IslemKayitlariModal = ({ onClose }) => {
  const [loglar, setLoglar] = useState([]);

  useEffect(() => {
    fetch("http://172.45.44.4/fernas-api/getLogs.php")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setLoglar(data.logs);
        }
      })
      .catch(err => {
        console.error("Log çekme hatası:", err);
      });
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content"  onClick={(e) => e.stopPropagation()}>
        <h2>İşlem Kayıtları</h2>
        <button className="close-button" onClick={onClose}>X</button>
        <div className="log-list">
          {loglar.length === 0 ? (
            <p>Kayıt bulunamadı.</p>
          ) : (
            <ul>
              {loglar.map((log) => (
                <li key={log.id}>
                  <strong>{log.kullanici}</strong> → {log.islem_turu} ({log.hedef})<br />
                  <em>{log.detay}</em><br />
                  <span style={{ fontSize: "0.85em", color: "#666" }}>{log.tarih}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default IslemKayitlariModal;
