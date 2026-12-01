# Lappi ylhäältä: Viiankiaapa, karttakerrosten teko (1.12.2026)

Aineistot (kaikki avoimia, CC BY 4.0):
- Maanmittauslaitos: ortokuva (`orto/normal_color_3067/orto_newest.vrt`), korkeusmalli 2 m (`dem2m/dem2m_direct.vrt`),
  peruskartta 2025 (`peruskartta/2025/U4/U44/U4433[LR]`, `U4434[LR]`). Haetaan Funetin peilistä
  https://www.nic.funet.fi/index/geodata/mml/ ilman tunnuksia (GDAL /vsicurl/).
- GTK: Maaperä 1:200 000 (WMS `GTK_Maapera_WMS`, taso `maapera_200k_maalajit`).

Ympäristö: python -m venv geo && geo/Scripts/python -m pip install pyproj rasterio numpy pillow scipy pyshp

Järjestys (ajetaan kansiosta, jossa on alikansio `viianki/`; skriptit olettavat sen polun):
1. `fetch_overview.py` (yleiskuva 486500–497500 × 7485500–7498000, ETRS-TM35FIN)
2. `fetch_close.py A 492300 7489800 2400 1600` ja `fetch_close.py B 490800 7494400 3300 2200`
3. peruskarttatiilet `pk/`-kansioon, sitten `pk_crop.py A …` ja `pk_crop.py B …`
4. `lrm.py A` (korkeuserokuva: korkeusmalli miinus 80 m pehmennys, laattasaumat pois rivi- ja sarakemediaanilla)
5. `final.py <public/images/from-above/viiankiaapa>` (WebP 1600 + 800)

Merkkien paikat (`src/data/fromAbove/viiankiaapa.ts` MARKERS) on luettu peruskartasta, ei ilmakuvasta.
Kaltevuus: tason sovitus lähikuvan A korkeusmalliin (1,22 m/km, laskee suuntaan 32°).
