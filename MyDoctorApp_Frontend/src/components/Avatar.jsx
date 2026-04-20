import { useState } from 'react';

/* ── Initials palette ──────────────────────────────────── */
const PALETTE = [
  ['#0EA5A4', '#f0fdfa'], ['#7c3aed', '#f5f3ff'], ['#d97706', '#fffbeb'],
  ['#1d4ed8', '#eff6ff'], ['#16a34a', '#f0fdf4'], ['#be185d', '#fdf2f8'],
  ['#9333ea', '#faf5ff'], ['#0369a1', '#f0f9ff'], ['#15803d', '#f0fdf4'],
  ['#b45309', '#fef3c7'],
];

function nameHash(name = '') {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return Math.abs(h);
}
function colorFor(name) { return PALETTE[nameHash(name) % PALETTE.length]; }
function initials(name = '') {
  const p = name.trim().split(/\s+/);
  if (!p[0]) return '?';
  return p.length === 1 ? p[0][0].toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

/* ── Curated Unsplash doctor photos (gender-appropriate) ──
   Unsplash CDN confirmed working on restricted networks.    */
const DR_MALE = [
  '1622253692010-d3fc69cfb173', // male doctor dark skin — CONFIRMED (used on landing page)
  '1612349317150-e413f6a5b16d', // Asian male in white coat
  '1584820927498-cad76a51b696', // doctor with stethoscope
  '1559757173-7861ebc7d1d8',    // smiling male doctor
  '1537368910025-700350fe46c7', // male medical professional
  '1612531386530-97286d97c2d2', // doctor looking at camera
  '1506794778202-cad84cf45f1d', // professional male portrait
];

const DR_FEMALE = [
  '1594824476967-48c8b964273f', // female doctor with stethoscope
  '1559839734-2b71ea197ec2',    // female doctor white coat
  '1527613426441-4da17471b66d', // female medical professional
  '1651008376811-b90baee60c1f', // female doctor smiling
  '1582750433449-648ed127bb54', // female healthcare worker
  '1638202993928-7267aad84c31', // female doctor portrait
];

/* ── randomuser.me static portrait files for patients ──── */
function patientPhoto(name, gender) {
  const n = (nameHash(name) % 70) + 1;
  if (gender === 'Female') return `https://randomuser.me/api/portraits/women/${n}.jpg`;
  if (gender === 'Male')   return `https://randomuser.me/api/portraits/men/${n}.jpg`;
  return nameHash(name) % 2 === 0
    ? `https://randomuser.me/api/portraits/men/${n}.jpg`
    : `https://randomuser.me/api/portraits/women/${n}.jpg`;
}

function doctorPhoto(name, gender) {
  const h = nameHash(name);
  const useFemale = gender === 'Female' || (gender !== 'Male' && h % 3 === 0);
  const pool = useFemale ? DR_FEMALE : DR_MALE;
  const id = pool[h % pool.length];
  return `https://images.unsplash.com/photo-${id}?w=150&h=150&fit=crop&crop=faces&auto=format&q=80`;
}

function photoFor(name, role, gender) {
  if (role === 'doctor') return doctorPhoto(name, gender);
  return patientPhoto(name, gender); // patient / admin / default
}

/**
 * Avatar — real face photo with two-tier fallback.
 *
 * Props:
 *   name    {string}   Full name
 *   src     {string}   Explicit image URL (overrides auto)
 *   role    {string}   'doctor' | 'patient' | 'admin'
 *   gender  {string}   'Male' | 'Female'
 *   size    {number}   Diameter px (default 40)
 *   fontSize {number}  Initials font size
 *   style   {object}   Extra inline styles
 */
/**
 * seed — optional stable key used ONLY for photo selection (e.g. user ID).
 * When provided, the photo is always the same regardless of the name string.
 * name is still used for alt-text and the initials fallback.
 */
export default function Avatar({ name = '', src, seed, role = 'patient', gender, size = 40, fontSize, style = {} }) {
  const fs = fontSize || Math.round(size / 2.6);
  const [color, bg] = colorFor(name);
  const photoKey = seed != null ? String(seed) : name;

  // When seed is provided, derive gender entirely from the seed hash so the
  // photo is ALWAYS identical no matter which page calls Avatar or what gender
  // prop is passed.  Only fall back to the gender prop when there is no seed.
  const effectiveGender = seed != null
    ? (nameHash(photoKey) % 2 === 0 ? 'Male' : 'Female')
    : gender;

  // Two-tier fallback: primary → secondary → initials
  const primarySrc   = src || photoFor(photoKey, role, effectiveGender);
  const secondarySrc = role === 'doctor' ? patientPhoto(photoKey, effectiveGender) : null;

  const [imgSrc, setImgSrc]         = useState(primarySrc);
  const [usedSecondary, setSecondary] = useState(false);
  const [failed, setFailed]         = useState(false);

  const handleError = () => {
    if (!usedSecondary && secondarySrc) {
      setImgSrc(secondarySrc);
      setSecondary(true);
    } else {
      setFailed(true);
    }
  };

  const base = {
    width: size, height: size, borderRadius: '50%',
    flexShrink: 0, overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    ...style,
  };

  if (!failed) {
    return (
      <div style={base}>
        <img
          src={imgSrc}
          alt={name}
          onError={handleError}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    );
  }

  return (
    <div style={{ ...base, background: bg, color, fontWeight: 700, fontSize: fs, userSelect: 'none' }}>
      {initials(name)}
    </div>
  );
}
