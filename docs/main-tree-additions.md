# Main tree additions

> **Historical note:** This is the original authoring record for these six additions. Current prerequisite links live in `src/data/`, `docs/reasons/`, and `EXPLANATION.md`.

Six new topics and small additions to topics that exist.

Sources: `swebok` SWEBOK v4 (chapter.topic) | `earle` Physical Geology, Earle (section) | `uct` University of Cape Town GEO1008F, Introduction to Geology for Civil Engineers (course outline) | `env`, `ind`, `chem`, `ece`, `mech`, `civil` NCEES FE lists | `iitkgp` IIT Kharagpur, Water and Wastewater Engineering (lecture and section) | `iitk` IIT Kanpur, Water Quantity Estimation (lecture heading) | `kfupm` KFUPM CE 370, Lecture 2 | `oxob` Organizational Behavior, OpenStax (section) | `oxfa`, `oxma` Principles of Accounting volumes 1 and 2, OpenStax (section) | `carleton` Introduction to Theory of Computation, Maheshwari and Smid, Carleton University (section)

## Software Construction
id: construct | region: software | shown for: software | learn first: unittest | list source: swebok 4
Description: Turning a design into working code, and finding and fixing what is wrong or slow.
Use: Finding why an app freezes when a file is empty.
What it is: Writing the first version is only part of the job. Most of the work is finding mistakes, making code safe and fast, and using good tools.

| Term | Meaning | Source |
|---|---|---|
| Debugging | finding the cause of a mistake and fixing it | swebok 16.4.6 Debugging |
| Development environment | a set of tools, often one program, to write, run and debug code | swebok 4.5.1 Development Environments |
| Defensive programming | checking inputs so that bad data does no harm | swebok 4.4.4 Defensive Programming |
| Design by contract | stating what a function needs and what it promises | swebok 4.4.4 Design by Contract |
| Software reuse | building with parts that already exist, and making parts others can use | swebok 4.1.4 Reusing Assets |
| Generics | code that works for many data types | swebok 4.4.3 Parameterization, Templates, and Generics |
| Table-driven code | looking up answers in a table in place of many conditions | swebok 4.4.7 Table-Driven Construction Techniques |
| Settings outside the code | changing behavior without building the program again | swebok 4.4.8 Runtime Configuration |
| Internationalization | preparing software for other languages and regions | swebok 4.4.8 Internationalization |
| Middleware | software that connects programs and services | swebok 4.4.11 Middleware |
| Cross-platform development | one product for several kinds of device or system | swebok 4.3.8 Cross-Platform Development and Migration |
| Profiling | measuring where a program spends its time | swebok 4.5.4 Profiling, Performance Analysis, and Slicing Tools |
| Code tuning | small changes that make slow parts faster | swebok 4.4.14 Performance Analysis and Tuning |
| Low-code platforms | building complete applications with little or no hand-written code | swebok 4.5.2 Low-Code/Zero-Code Platforms |

Goals: find a mistake in a program you did not write | measure a slow program and make its slowest part faster | protect a function against bad input

Why after Unit Testing: a failing test shows where to start debugging.

## Geology for Engineers
id: geology | region: civil | shown for: civil, environmental | learn first: nothing | list source: none (courses)
Description: What the ground is made of, how it formed and which natural dangers it holds.
Use: Checking the rock under a planned dam.
What it is: Rock and soil are the oldest building materials, and every site has its own history. That history explains why the ground is strong, weak, wet or moving.

| Term | Meaning | Source |
|---|---|---|
| Minerals | the natural crystals that rocks are made of | earle 2.6 Mineral Properties |
| Clay minerals | tiny flat minerals; some swell when wet | uct clay minerals, their structure and properties |
| Igneous, sedimentary and metamorphic rocks | rocks from melt, from layers, and from heat and pressure | earle 1.4 Minerals and Rocks |
| Common rocks | granite, basalt, limestone, sandstone, slate and marble | uct Petrology of igneous, sedimentary and metamorphic rocks |
| Weathering | how water, ice and chemicals break rock down | earle 5.1 Mechanical Weathering; 5.2 Chemical Weathering |
| Layers of the Earth | crust, mantle and core | earle 9.1 Understanding Earth Through Seismology |
| Plate tectonics | large plates that move slowly and shape the land | earle 10.4 Plate, Plate Motions, and Plate Boundary Processes |
| Geological time | the long history of the Earth, split into named periods | earle 8.1 The Geological Time Scale |
| Relative dating | working out which rock or event is older, from layers, cuts and fossils | earle 8.2 Relative Dating Methods |
| Folds | rock layers bent by pressure | earle 12.2 Folding |
| Faults and joints | breaks in rock: faults have moved, joints have not | earle 12.3 Fracturing and Faulting |
| Strike and dip | the compass direction of a level line on a layer, and how steeply the layer tilts | earle 12.4 Measuring Geological Structures |
| Earthquake damage | shaking, sliding ground and soil that acts like liquid | earle 11.4 The Impacts of Earthquakes |
| Landslides and rockfalls | rock and soil moving downhill, from slow slides to sudden falls | earle 15.2 Classification of Mass Wasting |

Goals: name common rocks and say how each one formed | tell from a sketch of layers which rock is oldest | list the ground dangers at a site before building

Leads to Soil Classification: soil is broken-down rock. This also brings the topic to Groundwater Flow and Geotechnical Engineering.
Change with it: remove "Geologic features" (faults, folds and rock layers) from Geotechnical Engineering, because this topic now teaches it. In the Geotechnical specialization, change "Weathering" in Rock Classification to "Weathering grade: a rating of how far the rock has weakened".
Left out: rock mass classification and problem soils (both in the Cape Town course), because the Geotechnical specialization teaches them.

## Population and Demand Projections
id: popdemand | region: environmental | shown for: environmental, civil | learn first: algebra | list source: env 5A
Description: Estimating how many people a system will serve, and how much they will use.
Use: Choosing the size of a water plant for a growing town.
What it is: A pipe or plant must still be large enough many years from now. You estimate the future population first, then what each person will use.

| Term | Meaning | Source |
|---|---|---|
| Design period | how many years a system should be large enough | kfupm Design Period |
| Births, deaths and migration | the reasons a population changes | iitkgp M5L5 Population Forecasting |
| Census data | counts of the past that a forecast starts from | iitkgp M5L5 Population Forecasting |
| Arithmetic growth | adding the same number of people each period | iitkgp M5L5 5.1 Arithmetical Increase Method |
| Geometric growth | growing by the same percent each period | iitkgp M5L5 5.2 Geometrical Increase Method |
| Logistic growth | an S-shaped curve that slows near a limit | iitkgp M5L5 5.7 Logistic Curve Method |
| Use per person | the average water one person uses in a day | iitk Water Consumption Rate |
| Kinds of water demand | homes, businesses, industry, public use and losses | iitk Water Consumption for Various Purposes |
| Peak demand | the most water used in a day or an hour | iitk Fluctuations in Rate of Demand |
| Peak factor | how many times higher the busiest day or hour is than the average | iitk Fluctuations in Rate of Demand |
| Wastewater flow | the share of supplied water that reaches the sewer, plus leaks into it | iitkgp M4L4 4.4 Evaluation of Sewage Discharge |
| Solid waste generation | the waste one person makes in a day, times the population | env 5A solid waste |
| Energy demand | how much energy a growing area will need | env 5A energy |
| Cost of a wrong forecast | too low leaves a system too small; too high wastes money | iitkgp M5L5 Population Forecasting |

Goals: predict a town's population in 20 years with two methods and compare them | calculate the average and peak water demand of a town | explain why a wrong forecast is costly in both directions

Leads to Water Distribution: demand decides the size of pipes and tanks.
Change with it: remove "Per-person use", "Population forecast" and "Peak factors" from Water Demand and Storage in the Water specialization, because this topic now teaches them earlier. Reword "Present and future demand" to "Sizing for growth: building now for the demand of later years". Also leads to Waste Management (future waste depends on population) and to Sewers and Lift Stations, where "Wastewater quantity" becomes "Sewer design flow: choosing the average and peak flow a pipe must carry".

## Organizational Behavior
id: orgbehavior | region: industrial | shown for: industrial | learn first: communication | list source: ind 7A
Description: How people and groups act at work, and how a company is organized.
Use: Finding out why a new work method fails although it saves time.
What it is: A good plan can fail because of people. This subject explains what drives them, how groups work and how the shape of a company affects both.

| Term | Meaning | Source |
|---|---|---|
| Personality | lasting ways of thinking and acting that affect work | oxob 2.3 Personality: An Introduction |
| Job attitudes | how satisfied and committed people feel | oxob 3.5 Work-Related Attitudes |
| Errors in judging people | first impressions and stereotypes that mislead | oxob 3.2 Barriers to Accurate Social Perception |
| Cultural differences | values that change how people work and speak | oxob 2.7 Cultural Differences |
| Needs theories of motivation | what people want from work, such as pay, safety and growth | oxob 7.2 Content Theories of Motivation |
| Process theories of motivation | how goals, fairness and expected rewards change effort | oxob 7.3 Process Theories of Motivation |
| Reinforcement | rewards and results that make a behavior more or less common | oxob 4.2 Reinforcement and Behavioral Change |
| Group structure | roles, unwritten rules and size | oxob 9.2 Work Group Structure |
| Group decisions | more ideas, but also pressure to agree | oxob 6.6 Group Decision-Making |
| Leadership styles | different ways to lead, chosen to fit the situation | oxob 12.6 Situational (Contingency) Approaches to Leadership |
| Power and politics | how people gain influence, fairly or not | oxob 13.3 Political Behavior in Organizations |
| Negotiation | reaching an agreement that both sides accept | oxob 14.4 Negotiation Behavior |
| Organizational structure | grouping people by function, product or project | oxob 16.1 Organizational Structures and Design |
| Company culture | shared habits and beliefs in a company | oxob 15.5 Corporate Cultures |
| Managing change | helping people accept a new way of working | oxob 16.3 Managing Change |
| Work stress | causes of strain at work, and ways to reduce it | oxob 18.2 Organizational Influences on Stress; 18.3 Buffering Effects of Work related Stress; 18.4 Coping with Work related Stress |

Goals: compare two ways to organize a company | suggest why a team has lost motivation and what could help | plan how to introduce a new method to workers who doubt it

Why after Communication and Teamwork: it explains why teams behave as they do.
Leads to Work Design: larger jobs, teams and pay incentives build on motivation.

## Accounting
id: accounting | region: industrial | shown for: industrial | learn first: costs | list source: none (courses)
Description: Recording a company's money and reading the reports that show how it is doing.
Use: Checking whether a supplier is healthy enough for a long contract.
What it is: Every sale, purchase and loan is recorded by fixed rules. The reports show whether a company makes a profit, what it owns and what each product costs.

| Term | Meaning | Source |
|---|---|---|
| Financial and managerial accounting | reports for people outside, and for managers inside | oxfa 1.1 Distinguish between Financial and Managerial Accounting |
| Accounting equation | assets equal liabilities plus equity | oxfa 3.2 Expanded Accounting Equation |
| Double-entry records | each event changes at least two accounts | oxfa 3.5 Use Journal Entries to Record Transactions |
| Balance sheet | what a company owns, what it owes and the owners' share, on one day | oxfa 2.1 Balance Sheet |
| Income statement | sales minus costs over a period | oxfa 2.1 Income Statement |
| Cash flow statement | where cash came from and where it went | oxfa 2.1 Statement of Cash Flows |
| Accrual accounting | recording income when earned and costs when used, not when paid | oxfa 4.1 Concepts and Guidelines Affecting Adjusting Entries |
| Inventory valuation | rules such as first in, first out that set the value of stock | oxfa 10.1 Basic Inventory Valuation Methods |
| Liquidity | whether a company can pay its bills soon | oxfa 5.3 Current Ratio and Working Capital Balance |
| Job and process costing | adding up cost for one order, or for continuous production | oxma 4.1 Distinguish between Job Order Costing and Process Costing |
| Overhead rate | estimated indirect cost divided by an activity, such as labor hours | oxma 4.4 Compute a Predetermined Overhead Rate |
| Activity-based costing | assigning costs by the work each product causes | oxma 6.3 Calculate Activity-Based Product Costs |
| Contribution margin | what each sale leaves to cover fixed costs | oxma 3.1 Explain Contribution Margin |
| Operating budget | planned sales, production and running costs for the coming period | oxma 7.2 Prepare Operating Budgets |
| Standard costs and variances | the planned cost of one unit, and how far the actual cost is from it | oxma 8.1 Standard Cost; 8.5 Variance Analysis |

Goals: read a balance sheet and an income statement | calculate the full cost of one product, with overhead | explain how a company with a profit can run out of cash

Why after Types of Cost: accounting sorts and records these costs.

## Theory of Computation
id: theory | region: software | shown for: software | learn first: complexity | list source: swebok 17.5–17.6 (finite-state machines, grammars and regular expressions; the rest comes from the course)
Description: What computers can and cannot do, shown with simple model machines.
Use: Knowing that no tool can find every endless loop.
What it is: Some problems are easy, some are too slow, and some can never be solved by any program. Simple model machines make this clear.

| Term | Meaning | Source |
|---|---|---|
| Formal language | a set of strings made from a chosen alphabet | carleton 1.2 Mathematical preliminaries |
| Finite automata | simple machines that read a string one symbol at a time, move between states, and accept or reject it | carleton 2.2 Deterministic finite automata |
| Nondeterminism | a model where a state can have several possible next moves | carleton 2.4 Nondeterministic finite automata |
| Regular expressions | patterns that describe a set of strings | carleton 2.7 Regular expressions |
| Regular language | a set of strings that some finite automaton accepts | carleton 2.8 Equivalence of regular expressions and regular languages |
| Pumping lemma | a way to prove that no finite automaton can accept a language | carleton 2.9 The pumping lemma and nonregular languages |
| Context-free grammars | rules that build strings with nested parts, such as matching brackets | carleton 3.1 Context-free grammars |
| Pushdown automata | finite automata with a stack for memory | carleton 3.5 Pushdown automata |
| Turing machine | a simple model that can do whatever a computer can | carleton 4.1 Definition of a Turing machine |
| Church-Turing thesis | the idea that no computer can solve more than a Turing machine | carleton 4.4 The Church-Turing Thesis |
| Decidability | whether some program always stops with the correct yes or no answer | carleton 5.1 Decidability |
| Halting problem | no program can decide, for every program and input, whether it will stop | carleton 5.1.5 The Halting Problem |
| Class P | problems solved in time that grows no faster than a polynomial of the input size | carleton 6.2 The complexity class P |
| Class NP | problems where a proposed solution can be checked quickly | carleton 6.3 The complexity class NP |
| Reductions | turning one problem into another to compare how hard they are | carleton 6.5.1 Two examples of reductions |
| NP-complete problems | the hardest problems in NP; a fast method for one would solve every problem in NP | carleton 6.5 NP-complete languages |
| Satisfiability | deciding whether a true-or-false formula can be made true; a standard NP-complete problem | carleton 6.5.4 Examples of NP-complete languages |

Goals: draw a finite automaton that accepts a given pattern | write a regular expression for a simple email or date format | explain why some problems can never be solved by a program

Why after Algorithm Efficiency: it uses running time to group problems.

## Small additions to topics that exist

| Topic (id) | Change | Text | Source |
|---|---|---|---|
| General Chemistry (chemistry) | add | Normality: concentration counted by reacting units, such as acid protons | chem 5A normality |
| Atoms and Bonding (atoms) | add | Valence: how many bonds an atom usually makes | chem 5A valence |
| Newton's Laws (newton) | rename Friction | Static and kinetic friction: resistance before sliding starts, and while it goes on | phys 6.2 Friction; mech 7B kinetic friction |
| Chemical Treatment (chemtreat) | reword Rapid mixing | Fast and slow mixing: spreading a chemical quickly, then stirring gently so that particles join (flocculation) | mit185 Sedimentation-Flocculation; env 12C flocculation |
| Groundwater Flow (groundwater) | add | Specific capacity: the pumping rate of a well for each meter of drawdown | env 11B specific capacity |
| Air Dispersion (dispersion) | reword Atmospheric stability | Atmospheric stability: whether air rises and mixes or stays still, sorted into classes | env 13D stability classes |
| Project Scheduling (schedulingcpm) | add | Resource allocation: assigning the available people and machines to tasks | civil 14C allocation of resources |
| Probability (probability) | add | Linear combinations: weighted sums such as aX + bY, and how to find their average and spread | ind 5B linear combinations |
| Programming Basics (programming) | add | Scripting: short programs that automate a task | ece 17C scripting |
| Engineering Economics (econ) | add | Lease, buy or make: comparing three ways to get what you need | chem 13D lease/buy/make |
| Process Control (processcontrol) | reword Control computers | Control computers: a distributed control system (DCS) for a whole plant, or a programmable logic controller (PLC) for one machine | chem 15C DCS, PLC |
| Public Safety (safety) | move here from Environmental Health and Regulations | Radiation safety: time, distance and shielding | ece 3C radiation protection |
| Surveying (surveying) | add | Geographic information systems: maps in layers that a computer can search and compare | uct APG1023S Surveying and Geographic Information Systems |
