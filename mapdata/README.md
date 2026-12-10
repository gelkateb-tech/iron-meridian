# mapdata — Step 1b map texture test data

Test crops and small world copies of real elevation and land-cover data. Not used by the game code yet.

## Sources (downloaded 2026-12-10, ~03:31 UTC)

| Download | URL | Size (bytes) |
|---|---|---|
| ETOPO 2022 15s tile N45E030 (30–45N, 30–45E) | https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N45E030_surface.tif | 30,731,224 |
| ETOPO 2022 15s tile N60E030 (45–60N, 30–45E) | https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N60E030_surface.tif | 35,075,707 |
| ETOPO 2022 15s tile N00W075 (15S–0, 75–60W) | https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N00W075_surface.tif | 37,227,671 |
| ETOPO 2022 15s tile N00W060 (15S–0, 60–45W) | https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N00W060_surface.tif | 37,139,712 |
| ETOPO 2022 60s global surface | https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/60s/60s_surface_elev_gtif/ETOPO_2022_v1_60s_N90W180_surface.tif | 465,969,062 |
| Natural Earth I, high res, land cover, no shaded relief (v2.0) | https://naciscdn.org/naturalearth/10m/raster/NE1_HR_LC.zip | 134,159,122 (zip; NE1_HR_LC.tif inside is 699,962,298) |

Note: the THREDDS server (`/thredds/catalog/global/ETOPO2022/...`) only offers the NetCDF versions; the GeoTIFF tiles are served from `/mgg/global/relief/ETOPO2022/data/` on the same host. Raw downloads are not committed.

The caucasus crop reaches 45.35N, so it uses both N60E030 and N45E030 stacked; the amazon crop crosses 60W, so it uses N00W075 and N00W060 side by side.

## Encoding

- `*-elev*.png`: 16-bit grayscale PNG, value = round(metres + 11000), clipped to 0..65535. So 11000 = sea level; metres = value − 11000. ETOPO "surface" = top of ice / land / sea floor. No no-data pixels in any crop.
- `*-ne1.png`: 8-bit RGB PNG, native NE1 pixels (1 arc-minute, ~1.85 km at the equator), no resampling.
- `world-ne1-5400.jpg`: RGB JPEG quality 92.
- Rows run north to south, columns west to east; plate carrée (lat/lon, WGS84). Bounds below are the outer pixel edges.

## Files

| File | Pixels | Pixel size | North | South | West | East | Bytes |
|---|---|---|---|---|---|---|---|
| ankara-elev15s.png | 960×960 | 15″ (1/240°) | 41.929167 | 37.929167 | 30.858333 | 34.858333 | 963,200 |
| ankara-ne1.png | 240×240 | 1′ (1/60°) | 41.933333 | 37.933333 | 30.866667 | 34.866667 | 88,686 |
| amazon-elev15s.png | 960×960 | 15″ | −1.100000 | −5.100000 | −62.020833 | −58.020833 | 619,465 |
| amazon-ne1.png | 240×240 | 1′ | −1.100000 | −5.100000 | −62.016667 | −58.016667 | 82,524 |
| caucasus-elev15s.png | 960×960 | 15″ | 45.350000 | 41.350000 | 40.441667 | 44.441667 | 930,290 |
| caucasus-ne1.png | 240×240 | 1′ | 45.350000 | 41.350000 | 40.433333 | 44.433333 | 96,409 |
| ankara-elev60s-24.png | 1440×1440 | 1′ (1/60°) | 51.933333 | 27.933333 | 20.866667 | 44.866667 | 2,129,741 |
| ankara-ne1-24.png | 1440×1440 | 1′ | 51.933333 | 27.933333 | 20.866667 | 44.866667 | 2,731,312 |
| amazon-elev60s-24.png | 1440×1440 | 1′ | 8.900000 | −15.100000 | −72.016667 | −48.016667 | 1,844,158 |
| amazon-ne1-24.png | 1440×1440 | 1′ | 8.900000 | −15.100000 | −72.016667 | −48.016667 | 2,788,932 |
| caucasus-elev60s-24.png | 1440×1440 | 1′ | 55.350000 | 31.350000 | 30.433333 | 54.433333 | 1,906,089 |
| caucasus-ne1-24.png | 1440×1440 | 1′ | 55.350000 | 31.350000 | 30.433333 | 54.433333 | 2,821,666 |
| world-elev60s-5400.png | 5400×2700 | 4′ (1/15°) | 90 | −90 | −180 | 180 | 16,753,865 |
| world-ne1-5400.jpg | 5400×2700 | 4′ | 90 | −90 | −180 | 180 | 1,387,420 |

Each crop is 4°×4° around its centre (ankara 39.93N 32.86E; amazon 3.10S 60.02W, Manaus; caucasus 43.35N 42.44E, Elbrus), with the edges snapped to the nearest source pixel edge, so the 15″ and 1′ crops of an area can differ by up to 0.5 source pixel.

Elevation ranges (metres): ankara −2069 to 3191 (Black Sea corner), amazon 3 to 269, caucasus −1838 to 5583 (Elbrus peak averaged over a 15″ cell), world −10461 to 6750 (after 4×4 area averaging).

The `*-24.png` files are 24°×24° crops around the same three centres, taken at the sources' native 1′ pixels with no resampling: elevation from the ETOPO 2022 60s global GeoTIFF (same +11000 encoding), colour from NE1_HR_LC.tif. Edges are snapped to source pixel edges; both sources share the same 1′ grid, so each area's elevation and NE1 crops cover exactly the same area. None of them reaches 90N/90S, so none is clipped. Elevation ranges (metres): ankara −5117 to 5256, amazon −4774 to 5736 (Andes and Caribbean), caucasus −2929 to 5256.

World files: 60s ETOPO and 1′ NE1 (both 21600×10800) area-averaged over 4×4 pixel blocks to 5400×2700.

## Licences

- ETOPO 2022 (v1): NOAA National Centers for Environmental Information (NCEI). US government work, public domain. Citation: NOAA NCEI (2022), ETOPO 2022 15 Arc-Second Global Relief Model, doi:10.25921/fd45-gt74.
- Natural Earth I (NE1_HR_LC): Natural Earth, public domain (naturalearthdata.com). No attribution required.
