import { useCallback, useState } from "react";

export type Faculty = {
  id: string;
  name: string;
  short: string;
  lat: number;
  lng: number;
};

// Approximate, illustrative campus coordinates for the Alexandria University
// faculties. They are demonstration values, not surveyed or verified locations.
export const faculties: Faculty[] = [
  { id: "fcds", name: "Faculty of Computers and Data Science", short: "FCDS", lat: 31.2112, lng: 29.917 },
  { id: "engineering", name: "Faculty of Engineering", short: "Engineering", lat: 31.2068, lng: 29.9143 },
  { id: "medicine", name: "Faculty of Medicine", short: "Medicine", lat: 31.2028, lng: 29.9068 },
  { id: "dentistry", name: "Faculty of Dentistry", short: "Dentistry", lat: 31.2036, lng: 29.9059 },
  { id: "pharmacy", name: "Faculty of Pharmacy", short: "Pharmacy", lat: 31.2024, lng: 29.9051 },
  { id: "science", name: "Faculty of Science", short: "Science", lat: 31.193, lng: 29.9045 },
  { id: "commerce", name: "Faculty of Commerce", short: "Commerce", lat: 31.2092, lng: 29.9118 },
  { id: "arts", name: "Faculty of Arts", short: "Arts", lat: 31.2099, lng: 29.9133 },
  { id: "law", name: "Faculty of Law", short: "Law", lat: 31.2102, lng: 29.9141 },
  { id: "education", name: "Faculty of Education", short: "Education", lat: 31.2085, lng: 29.9102 },
  { id: "fine-arts", name: "Faculty of Fine Arts", short: "Fine Arts", lat: 31.228, lng: 29.949 },
  { id: "agriculture", name: "Faculty of Agriculture", short: "Agriculture", lat: 31.2072, lng: 29.91 },
  { id: "nursing", name: "Faculty of Nursing", short: "Nursing", lat: 31.2019, lng: 29.9072 },
  { id: "tourism", name: "Faculty of Tourism and Hotels", short: "Tourism and Hotels", lat: 31.2105, lng: 29.947 },
];

export const defaultFacultyId = "fcds";

export const getFaculty = (id: string) =>
  faculties.find((faculty) => faculty.id === id) ?? faculties[0];

type Point = { lat: number; lng: number };

// Great-circle (straight-line) distance in kilometres.
export function haversineKm(a: Point, b: Point) {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

export const distanceKm = (property: Point, faculty: Faculty) =>
  haversineKm(property, faculty);

export const formatKm = (km: number) => `${km.toFixed(1)} km`;

const STORAGE_KEY = "shp-faculty";

// Single persisted selection shared by the homepage search and every product page.
export function useSelectedFaculty() {
  const [facultyId, setFacultyIdState] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && faculties.some((faculty) => faculty.id === stored)
      ? stored
      : defaultFacultyId;
  });
  const setFacultyId = useCallback((id: string) => {
    localStorage.setItem(STORAGE_KEY, id);
    setFacultyIdState(id);
  }, []);
  return [facultyId, setFacultyId] as const;
}
