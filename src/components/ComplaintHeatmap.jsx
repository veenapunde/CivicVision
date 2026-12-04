import React, { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import "leaflet.heat";


// ============================================================
// HEATMAP LAYER
// ============================================================

function HeatmapLayer({ complaints }) {

  const map = useMap();

  const heatLayerRef = useRef(null);


  useEffect(() => {

    // Remove previous heatmap

    if (heatLayerRef.current) {

      map.removeLayer(
        heatLayerRef.current
      );

      heatLayerRef.current = null;

    }


    // Create valid heatmap points

    const points = complaints

      .filter(
        (complaint) =>
          complaint.latitude !== null &&
          complaint.latitude !== undefined &&
          complaint.longitude !== null &&
          complaint.longitude !== undefined
      )

      .map((complaint) => [

        Number(complaint.latitude),

        Number(complaint.longitude),

        getHeatIntensity(complaint)

      ]);


    // No valid locations

    if (points.length === 0) {

      return;

    }


    // Create heat layer

    heatLayerRef.current =
      L.heatLayer(

        points,

        {
          radius: 35,

          blur: 25,

          maxZoom: 17,

          max: 1

        }

      ).addTo(map);


    // Cleanup

    return () => {

      if (heatLayerRef.current) {

        map.removeLayer(
          heatLayerRef.current
        );

        heatLayerRef.current = null;

      }

    };

  }, [map, complaints]);


  return null;

}


// ============================================================
// HEAT INTENSITY
// ============================================================

function getHeatIntensity(complaint) {

  const priority =
    complaint.priority;


  if (priority === "High") {

    return 1.0;

  }


  if (priority === "Medium") {

    return 0.6;

  }


  if (priority === "Low") {

    return 0.3;

  }


  return 0.5;

}


// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ComplaintHeatmap() {

  const [complaints, setComplaints] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ==========================================================
  // FETCH COMPLAINTS
  // ==========================================================

  useEffect(() => {

    const fetchComplaints =
      async () => {

        try {

          setLoading(true);

          setError("");


          const response =
            await fetch(
              "http://127.0.0.1:8000/complaints/public"
            );


          if (!response.ok) {

            throw new Error(
              "Failed to fetch complaints"
            );

          }


          const data =
            await response.json();


          console.log(
            "Heatmap complaints:",
            data
          );


          setComplaints(
            Array.isArray(data)
              ? data
              : []
          );

        }

        catch (err) {

          console.error(
            "Heatmap error:",
            err
          );

          setError(
            "Unable to load complaint locations."
          );

        }

        finally {

          setLoading(false);

        }

      };


    fetchComplaints();

  }, []);


  // ==========================================================
  // VALID LOCATION COMPLAINTS
  // ==========================================================

  const locatedComplaints =
    complaints.filter(

      (complaint) =>

        complaint.latitude !== null &&

        complaint.latitude !== undefined &&

        complaint.longitude !== null &&

        complaint.longitude !== undefined

    );


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (

      <div
        style={{
          padding: "30px",
          textAlign: "center"
        }}
      >

        Loading complaint heatmap...

      </div>

    );

  }


  // ==========================================================
  // ERROR
  // ==========================================================

  if (error) {

    return (

      <div
        style={{
          padding: "30px",
          textAlign: "center",
          color: "red"
        }}
      >

        {error}

      </div>

    );

  }


  // ==========================================================
  // MAP
  // ==========================================================

  return (

    <div
      style={{
        width: "100%",
        borderRadius: "16px",
        overflow: "hidden",
        background: "#fff",
        border: "1px solid #e5e7eb"
      }}
    >


      {/* ====================================================
          HEADER
      ==================================================== */}

      <div
        style={{
          padding: "18px 20px",
          borderBottom:
            "1px solid #e5e7eb",
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center"
        }}
      >

        <div>

          <h3
            style={{
              margin: 0,
              fontSize: "18px"
            }}
          >

            🗺️ Complaint Heatmap

          </h3>


          <p
            style={{
              margin:
                "5px 0 0",
              fontSize: "13px",
              color: "#6b7280"
            }}
          >

            Complaint locations across the city

          </p>

        </div>


        <div
          style={{
            padding:
              "7px 12px",
            borderRadius:
              "20px",
            background:
              "#f5f3ff",
            color:
              "#6d28d9",
            fontSize: "13px",
            fontWeight: 600
          }}
        >

          {locatedComplaints.length} located complaints

        </div>

      </div>


      {/* ====================================================
          MAP
      ==================================================== */}

      <MapContainer

        center={[
          21.1458,
          79.0882
        ]}

        zoom={12}

        scrollWheelZoom={true}

        style={{
          height: "500px",
          width: "100%"
        }}

      >


        {/* ==================================================
            OPENSTREETMAP
        ================================================== */}

        <TileLayer

          attribution='&copy; OpenStreetMap contributors'

          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

        />


        {/* ==================================================
            HEATMAP
        ================================================== */}

        <HeatmapLayer
          complaints={
            locatedComplaints
          }
        />


        {/* ==================================================
            COMPLAINT MARKERS
        ================================================== */}

        {locatedComplaints.map(

          (complaint) => (

            <CircleMarker

              key={
                complaint.complaint_id ||
                complaint.id
              }

              center={[
                Number(
                  complaint.latitude
                ),

                Number(
                  complaint.longitude
                )
              ]}

              radius={7}

              pathOptions={{
                fillOpacity: 0.8
              }}

            >

              <Popup>

                <div
                  style={{
                    minWidth:
                      "200px"
                  }}
                >

                  <strong>

                    {complaint.title}

                  </strong>


                  <p
                    style={{
                      margin:
                        "8px 0"
                    }}
                  >

                    <b>ID:</b>{" "}

                    {
                      complaint.complaint_id
                    }

                  </p>


                  <p
                    style={{
                      margin:
                        "5px 0"
                    }}
                  >

                    <b>Category:</b>{" "}

                    {
                      complaint.category
                    }

                  </p>


                  <p
                    style={{
                      margin:
                        "5px 0"
                    }}
                  >

                    <b>Status:</b>{" "}

                    {
                      complaint.status
                    }

                  </p>


                  <p
                    style={{
                      margin:
                        "5px 0"
                    }}
                  >

                    <b>Priority:</b>{" "}

                    {
                      complaint.priority
                    }

                  </p>


                  <p
                    style={{
                      margin:
                        "5px 0"
                    }}
                  >

                    📍{" "}

                    {
                      Number(
                        complaint.latitude
                      ).toFixed(6)
                    },

                    {" "}

                    {
                      Number(
                        complaint.longitude
                      ).toFixed(6)
                    }

                  </p>

                </div>

              </Popup>

            </CircleMarker>

          )

        )}

      </MapContainer>


      {/* ====================================================
          EMPTY STATE
      ==================================================== */}

      {locatedComplaints.length === 0 && (

        <div
          style={{
            padding: "20px",
            textAlign: "center",
            color: "#6b7280"
          }}
        >

          No complaints with location
          coordinates are available yet.

        </div>

      )}

    </div>

  );

}