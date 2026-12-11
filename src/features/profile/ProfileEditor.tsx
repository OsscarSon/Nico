import { useEffect, useState } from "react";
import { academyTracks } from "../../content/academy";
import { setPreferences, usePreferences } from "../../preferences/store";
import { validNickname } from "../../preferences/model";
import { Link } from "../../app/router";
import { originalPathTitles } from "../../content/immersion/catalogue";
import { setAcademyPath } from "../academy2/learningPreference";
export function ProfileEditor() {
  const preferences = usePreferences(), [nickname, setNickname] = useState(preferences.nickname), [message, setMessage] = useState("");
  const [clearProfile, setClearProfile] = useState(false);
  useEffect(() => { setNickname(preferences.nickname); }, [preferences.nickname]);
  return <form className="profile-editor" onSubmit={e => { e.preventDefault(); if (!validNickname(nickname)) { setMessage("Use up to 24 characters without control or hidden formatting characters."); return; } setPreferences({ nickname }); setMessage("Profile saved in this browser."); }}>
    <label>Nickname<input value={nickname} onChange={e => { setNickname(e.target.value); setMessage(""); }} autoComplete="off" aria-describedby="nickname-help" /></label>
    <p id="nickname-help" className="muted">Use up to 24 characters, or leave blank to display “Learner”. Your nickname is stored in this browser.</p>
    <label>Preferred learning path<select value={preferences.learningPath} onChange={e => setPreferences({ learningPath: e.target.value as typeof preferences.learningPath })}><option value="">Explore independently</option>{academyTracks.map(t => <option key={t.id} value={t.id.toLowerCase()}>{t.id} · {originalPathTitles[t.id] ?? t.title}</option>)}</select></label>
    <p className="muted">This changes your home recommendation. If the path has no available lessons, Nico recommends another lesson.</p>
    <p><Link to="/paths">Choose a subject learning path ↗</Link></p>
    <button className="btn" type="submit">Save profile</button>
    <div className="profile-clear">
      <p>Clear local profile只会清除昵称和Preferred learning path；学习记录与其他设置保留。</p>
      {clearProfile ? <div className="row"><button className="btn danger-button" type="button" onClick={() => { setPreferences({ nickname: "", learningPath: "" }); setAcademyPath(""); setClearProfile(false); setMessage("Nickname and path preferences cleared. Progress retained."); }}>Confirm clear profile</button><button className="btn ghost" type="button" onClick={() => setClearProfile(false)}>Cancel clearing profile</button></div> : <button className="btn ghost" type="button" onClick={() => setClearProfile(true)}>Clear local profile</button>}
    </div>
    {message && <p role="status">{message}</p>}
  </form>;
}
