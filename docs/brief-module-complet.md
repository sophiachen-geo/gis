# Brief de l’étape suivante — module complet

> Consignes transmises par la cliente pendant l’exploration de design, à exécuter **dès qu’une
> direction créative aura été choisie**. Texte conservé tel que reçu (seule la mise en forme des
> listes a été nettoyée). Ne rien commencer avant le choix.

Develop the complete interactive educational module using the creative direction I have selected
from the design exploration.

## Titre du module

**Les données à référence spatiale et leur exploitation dans un contexte de SIG**

Public cible : étudiants en technologie de la géomatique, niveau collégial, Québec.
Langue : français québécois, registre scientifique accessible et rigoureux.

## Mission pédagogique

This is not a general introduction to GIS.
The primary subject is the concept of spatially referenced data.
The educational experience must progressively explain:

- What data are.
- How data differ from information.
- What spatial referencing means.
- How spatially referenced data differ from other data.
- What forms spatially referenced data can take.
- What their essential properties and components are.
- How their spatial dimension is exploited within a GIS.
- How the exploitation of data produces information.
- How to critically evaluate the information produced.

The distinction between data and information introduced at the beginning must return explicitly
at the end.
Use conceptual discovery, comparison, manipulation, prediction, observation and explanation.
Do not reduce GIS to mapping software or layer visualization.

## Architecture pédagogique

### Chapitre 1 — Objectifs d’apprentissage

Present three observable learning objectives.

À la fin de cette leçon, vous serez en mesure de :

1. Distinguer les données à référence spatiale des autres données.
2. Identifier leurs modes de référencement, leurs principales composantes et leurs formes de représentation.
3. Expliquer comment leur dimension spatiale est exploitée dans un SIG pour produire de l’information géographique.

The live presentation must start immediately with these objectives.

### Chapitre 2 — Donnée ou information ?

Create an interactive experience beginning with the isolated numerical value 12.
Allow the teacher to progressively reveal:

- 12.
- 12 mètres.
- Hauteur : 12 mètres.
- Hauteur d’un érable : 12 mètres.
- Hauteur d’un érable identifié, mesurée à une date donnée.
- Localisation de cet érable.

The same numerical value acquires additional meaning as context is introduced.
Explain that data are representations of observations, measurements or facts, and that
information results from their interpretation within a context.
Do not falsely imply that all data are meaningless or unprocessed.
Information produced by one analysis may become input data for another.
Ask students to remember this distinction because it will be revisited at the end.

### Chapitre 3 — Qu’est-ce qu’une référence spatiale ?

Create a sequence showing the difference between:

- A value.
- A measurement.
- A spatial relationship.
- A spatial reference.
- Spatially referenced data.

Use a coherent example:
25 → 25 mètres → 25 mètres au nord → 25 mètres au nord d’un point identifiable.

Explain why the reference matters.
Distinguish:

- Position physique.
- Coordonnées.
- Repère spatial.
- Système de référence de coordonnées.
- Géométrie.
- Relation spatiale.

#### Interactive coordinate laboratory

Build a genuinely functional Cartesian coordinate simulator.
Display two coordinate systems with identical axis orientations and units but different origins.
Allow users to:

- Move the origin.
- Select a point.
- Preserve coordinate values while changing the reference system.
- Preserve the physical position while changing the reference system.
- Observe how the coordinate values change.
- Reset the simulation.

Ask for a prediction before revealing the result.
Teach two fundamental principles:

- Identical coordinates may correspond to different physical positions when expressed in different reference systems.
- Identical physical positions may be expressed by different coordinates in different reference systems.

Provide optional advanced explanations concerning geodetic datums, projected coordinate systems,
geographic coordinates and vertical references.

### Chapitre 4 — Qu’est-ce qu’une donnée à référence spatiale ?

Introduce the definition:

> Une donnée à référence spatiale est une donnée associée à une localisation dans un espace
> défini, directement par des coordonnées ou indirectement par une référence géographique
> exploitable.

Explain that spatial referencing is not determined by the file format.

#### Interactive concept classification

Create examples and counterexamples that students can classify:

- A numerical temperature without geographic context.
- Temperature associated with geographic coordinates.
- A population table indexed by municipality.
- An address.
- A cadastral lot identifier.
- A photograph without location information.
- A photograph with GPS metadata.
- A georeferenced satellite image.
- A table of tree heights containing only arbitrary identifiers without spatial associations.

For every answer, provide an explanatory response.
Include ambiguous cases that depend on whether an external geographic reference exists.
Avoid presenting classification as an arbitrary memorization exercise.

### Chapitre 5 — Les modes de référencement spatial

Build an interactive explorer showing the different mechanisms through which a geographic entity
or phenomenon can be located.
Cover:

- Geographic coordinates.
- Projected coordinates.
- Three-dimensional coordinates.
- Local coordinate systems.
- Municipal addresses.
- Postal codes.
- Cadastral identifiers.
- Administrative and statistical geographic identifiers.
- Place names.
- Relative positions.
- Linear referencing.
- Spatial grid identifiers.

Explain that coordinate-based and geographic-identifier-based referencing are two major
families, while relative, linear and grid-based approaches can be described as specific
mechanisms.
Do not falsely present all mechanisms as mutually exclusive normative categories.
Use the same tree or geographic entity throughout where feasible.
For every referencing mechanism, display:

- What information is actually recorded.
- How the location can be recovered.
- What geographic extent or position it identifies.
- Which additional data or conventions may be necessary.
- What analyses are possible.
- What limitations remain.

A cadastral lot identifies a parcel, not necessarily the exact location of an individual tree
inside that parcel.
An address does not automatically identify the precise location of every object associated
with it.

### Chapitre 6 — Anatomie d’une donnée à référence spatiale

Develop an explorable scientific diagram that distinguishes:

1. Spatial reference.
2. Geometry or spatial representation.
3. Descriptive or thematic attributes.
4. Temporal information, where available.
5. Metadata.
6. Data quality and fitness for use.

Use a data inspector interface that allows students to select a geographic object and examine
its different components.
Do not confuse dataset-level metadata with feature-level attributes.

#### Representation laboratory

Show how a geographic phenomenon can be represented through different models:

- Vector points.
- Vector lines.
- Vector polygons.
- Raster grids.
- Point clouds.
- Triangulated surfaces.
- Three-dimensional meshes.

Distinguish representations of discrete entities from representations of geographic fields.
Demonstrate that the same real-world phenomenon can be represented differently depending on
scale, resolution and analytical purpose.
For example:

- A tree represented as a point for an inventory.
- Its canopy represented as a polygon for an area calculation.
- Vegetation height represented as raster cells.
- Its physical structure represented as a three-dimensional point cloud.

Explain what each representation preserves and what it simplifies or omits.

#### Format explorer

Show concrete examples of:

- CSV.
- GeoJSON.
- GeoPackage.
- GeoTIFF.
- LAS/LAZ.
- GPX.

Allow students to inspect small, readable examples of underlying data structures.
Teach the distinction between:

- Mode de référencement.
- Modèle de représentation.
- Format de stockage.

These are separate concepts.

### Chapitre 7 — Les données à référence spatiale dans un SIG

Introduce GIS rigorously as an organized system involving:

- Data.
- Hardware.
- Software.
- People.
- Methods and processes.

Acknowledge that GIS is not merely a mapping application.
Distinguish GIS from GIScience in an optional supplementary explanation, referring to Michael
Goodchild’s work.
Then focus specifically on the informational component.
Explain that spatially referenced data provide the material that GIS can acquire, structure,
manage, query, integrate, analyze and communicate.

#### Core conceptual demonstration

Show two datasets with no shared thematic attributes.
Dataset A represents trees.
Dataset B represents buildings.
Explain that compatible spatial references allow these datasets to be related through location
and geometry.
Demonstrate the distinction between:

- Attribute-based queries.
- Spatial queries.
- Attribute-based joins.
- Spatial joins.

The central insight is that space becomes a common dimension through which otherwise unrelated
datasets can be associated.
Explain how GIS layers organize geographic representations without suggesting that the
underlying database must be organized exclusively as visual layers.
Teach the following analytical possibilities through concise examples:

- Location.
- Distance.
- Direction.
- Proximity.
- Inclusion.
- Intersection.
- Adjacency.
- Connectivity.
- Spatial distribution.

### Chapitre 8 — Laboratoire SIG interactif

Build a genuinely functional mini-GIS.
Do not use a prerecorded animation or hardcoded analytical result.
Use a defined local Cartesian coordinate system in meters.

Create a rectangular school building:

- X minimum = 40 m.
- X maximum = 60 m.
- Y minimum = 30 m.
- Y maximum = 40 m.

Create three trees:

- Tree A: maple, 12 m high, coordinates (50, 48).
- Tree B: maple, 12 m high, coordinates (50, 65).
- Tree C: oak, 6 m high, coordinates (70, 30).

#### Research question

Quels arbres pourraient géométriquement atteindre le bâtiment s’ils tombaient dans sa direction ?

#### Functional interactions

Allow users to:

- Toggle geographic layers.
- Select trees.
- Inspect geometry and attributes.
- Select features from the attribute table.
- Synchronize table selection with map selection.
- Measure distances.
- Move trees.
- Change tree heights.
- Generate buffer zones whose radii correspond to tree heights.
- Execute spatial intersection analysis.
- Inspect analytical results.
- Reset to the original scenario.

Use real geometric calculations.
The minimum distance from a tree point to the building footprint must be calculated from its
coordinates.
The simplified exposure criterion is distance less than or equal to tree height.
Treat boundary contact as an intersection.

Initial expected results:

- Tree A: minimum distance 8 m, height 12 m, potential geometric reach.
- Tree B: minimum distance 25 m, height 12 m, no potential geometric reach.
- Tree C: minimum distance 10 m, height 6 m, no potential geometric reach.

When the geometry or attributes change, all analytical results must update correctly.
Display results through both the map and the attribute table.

#### Educational sequence

First, show the datasets.
Then ask students what information is missing.
Next, ask them to propose an analytical approach.
Reveal the analysis only after they have formulated a prediction.
Finally, allow them to modify the input data and observe how the information produced changes.
Clearly distinguish observations from derived analytical results.

### Chapitre 9 — Du résultat au jugement critique

Ask:

> Notre analyse spatiale suffit-elle à conclure que cet arbre présente un risque réel pour le
> bâtiment ?

Provide nuanced explanations rather than a simplistic binary response.
Distinguish:

- Geometric possibility.
- Potential exposure.
- Probability of tree failure.
- Vulnerability.
- Consequences.
- Actual risk.

Explain why the available data support a geometric screening result but do not establish the
probability of failure or a complete risk assessment.
Create an interactive data-quality challenge in which users can introduce:

- Outdated tree measurements.
- Missing trees.
- Incorrect coordinate references.
- Position uncertainty.
- Incorrect building geometry.
- Height measurement uncertainty.

Allow students to observe how these problems may affect the conclusions.
Introduce the concept of fitness for use.
Teach that accurate computation does not guarantee valid interpretation.

### Chapitre 10 — Retour aux objectifs

Return explicitly to the opening distinction between data and information.
Show how the original observations became spatially referenced data, how GIS enabled their
integration and analysis, and how a new piece of geographic information was produced.
Conclude with the idea:

> La référence spatiale permet de rattacher les données à l’espace. Le SIG permet notamment
> d’exploiter cette dimension pour établir des relations, effectuer des analyses et produire de
> l’information géographique.

Add a short formative assessment measuring whether students can transfer this reasoning to a
different geographic problem.

## Application modes

### Presentation mode

Design a dedicated guided 5–7 minute teaching experience.
Include:

- Fullscreen presentation.
- Previous and next navigation.
- Keyboard shortcuts.
- Teacher-controlled reveals.
- A predictable presentation sequence.
- Large projection-friendly typography.
- Minimal essential text.
- No automatic advancement.
- No mandatory external interaction from students’ personal devices.
- Optional speaker notes and timing indicators.

Keep detailed explanations accessible but outside the essential presentation path.
The essential presentation must prioritize:

1. Learning objectives.
2. Data versus information.
3. Spatial reference.
4. Definition and components of spatially referenced data.
5. Their exploitation in GIS.
6. The interactive GIS demonstration.
7. Critical interpretation and return to information.

### Exploration mode

Create a comprehensive independent learning resource.
Allow unrestricted navigation between chapters.
Include:

- Additional definitions.
- Scientific illustrations.
- Manipulable simulations.
- Glossary.
- Examples and counterexamples.
- Formative exercises.
- Explanatory feedback.
- Scientific references.
- Optional advanced material.

Students must be able to explore the module without the teacher.

## Technical architecture

Use React, TypeScript and Vite.
Use SVG for scientifically precise interactive diagrams.
Use Canvas or WebGL only where justified.
Avoid unnecessary dependencies.
Keep the educational content separate from the presentation components and computational logic.
Build reusable components so future geomatics modules can share the same architecture.
The first module must work entirely without a backend.
Avoid external API dependencies for the live teaching experience.
Bundle required visual assets locally, respecting their licenses.

Provide:

- A local development version.
- A production build.
- An offline-capable presentation version.
- A printable learning summary.
- A README explaining how to edit educational content.
- Automated tests for the geometric calculations.
- Browser tests for the interactive components.

## Scientific quality assurance

Use authoritative references, including:

- Penn State University, *The Nature of Geographic Information*.
- GIS&T Body of Knowledge.
- Michael Goodchild’s work on Geographic Information Science.
- ISO 19111, 19112 and 19148, where relevant.
- Official GIS documentation.
- Official Québec and Canadian geomatics terminology where appropriate.

Verify bibliographic references and do not invent citations.
Clearly label fictional data, conceptual illustrations and simplified simulations.
Do not present pedagogical classifications as international standards.

## Design quality assurance

Preserve the selected distinctive visual identity.
Do not gradually revert to generic AI-generated interface patterns as more chapters are added.
Use interaction to support reasoning, not to provide decorative entertainment.
Test the application in a browser.
Inspect screenshots at 1920 × 1080, 1280 × 720 and tablet dimensions.
Check for overflow, poor contrast, inaccessible controls, unreadable text, misleading diagrams
and scientifically incorrect visual representations.
Test every interactive component.
Report any incomplete features, unresolved scientific issues or implementation limitations.

The final result must feel like a carefully authored scientific educational publication, not an
AI-generated website, a PowerPoint presentation or a generic learning management system.
