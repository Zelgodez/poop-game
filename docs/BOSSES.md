# Bosses

114 bosses: 80 scheduled, 17 secret and 17 monsters that come after the win. Each has its own drawing with separately moving parts (`run-bodies*.mjs`), four attacks of its own (`run-fights.mjs`) and its own fall. They share the machinery: the rig (`run-rig.mjs`), the attack engine (`run-fight.mjs`) and the hazard drawings (`run-hazards.mjs`).

Phases change at 70%, 40% and 15% health. In phase 2 a part comes loose; shooting it off stuns the boss and costs it an attack. In rematches some bosses change in another order.

## Checked for every boss below
- [x] Looked at: waiting in all four phases, walking, arriving, stunned, gloating and falling, plus the warning and the strike of all four attacks.
- [x] `tests/fights.test.mjs`: each of the four attacks hits somebody who stands still, and can be dodged.
- [x] `tests/bosses.test.mjs` and `tests/overtime.test.mjs`: all four phases are reached in order and none can be skipped, the attack of each phase is used, its loose part can be shot off, and nothing of the boss is left to hurt you when it falls.
- [x] Played in a browser through all four phases to the end without an error, and every page of the Crapendium opened at desktop and phone size.

How hard each fight feels to a person is not something these checks can tell.

## Sanitation Lab
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Night Janitor (`janitor`) | Clean Strip | Wring It Out | Dual Plungers | Runaway Polisher | Bucket | He checks his watch, punches out and walks off. |
| The Health Inspector (`inspector`) | Citation | Off Limits | Tape Measure | CONDEMNED | Clipboard | He inspects the wreckage and writes himself up. |
| The Rogue Plumber (`plumber`) | Wrench Turn | Burst Supply Line | Pipe Bulge | Full Bore | Tool Belt | The water stops. He pulls his pants up and the wrench drags them down. |
| Professor Plop (`professor`) | Tipping the Flask | Foaming Over | He Drinks It | Three Hiccups | Flask | He shrinks into a specimen jar and labels himself. |
| The Porcelain God (`throne`) | Rising Lid | Cracked Rim | Tipping Tank | Divine Flush | Golden Lid | A tiny repair float pops up wearing the crown. |
| Subject Number Two (`subject`) | Palm on the Glass | Burst Seam | Out of the Vat | Number One at Last | Vat Lid | He swaps the labels on the two jars and finally gets number one. |
| The Superbug (`superbug`) | Budding | The Nucleus Divides | Crawling Raft | One Mind | Flagellum | The last surviving germ wipes down the seat. |

## Executive Washroom
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Helen From HR (`hr`) | Highlighted Line | Reply All | Cubicle Walls | Redacted | Employee File | She hands herself an exit questionnaire and immediately bins it. |
| The Copier (`copier`) | Scanner Bar | Paper Jam | Second Lid | It Duplicates Itself | Paper Tray | A single sheet emerges with a perfect print of its own backside. |
| The Auditor (`auditor`) | Tap, Tap, Tap | Collecting the Balance | Stamp Arms | Full Audit | Calculator | The calculator displays a refund and he faints. |
| The Chief Excrement Officer (`ceo`) | Signed Checks | Hostile Takeover | Boardroom Table | Golden Parachute | Briefcase | The parachute snags on the company logo and leaves him dangling. |
| The Board of Directors (`board`) | Show of Hands | Projector | Floating Table | Unanimous | Treasurer | The meeting adjourns and immediately sends a follow-up invitation. |

## Gym Locker Room
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Dreadmill (`treadmill`) | Belt Speed | Incline: Maximum | Loose Roller | Cardio Never Ends | Heart Monitor | The display congratulates you on burning a single calorie. |
| Brad the Spotter (`spotter`) | Pose, Then Drop | Shoulder Roll | Tilting Bar | Walking Lunges | Weight Plate | He asks the fallen bar if it had one more in it. |
| Coach Sweatband (`coach`) | On Your Marks | Dodgeball Drill | Starting Line | Wind Sprints | Whistle | He collapses, then reflexively stops the watch. |
| Dunkin the Mascot (`mascot`) | Pump Up the Crowd | Split Shoulders | Blind Stomping | Sudden Death Overtime | Foam Finger | The head comes off to reveal a smaller identical mascot head. |
| Maximum Gains (`gains`) | One Arm at a Time | Split Shirt | Leg Day | One Last Press | Left Glove | His tiny head asks whether anyone got that on video. |

## Festival Porta-Potties
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Teal Cassidy (`teal`) | Mirror Check | Loose Basket | One Wheel Up | Victory Lap | Basket | She parks perfectly, then the basket falls off. |
| Tiny the Bouncer (`bouncer`) | Arms Crossed | Burning List | Velvet Rope | Everybody Out | Guest List | He checks his own name and politely escorts himself out. |
| DJ Dysentery (`dj`) | Backspin | Bass Boosted | Compression | The Drop | Headphone | The record skips on a single unfortunate sound. |
| Lord of the Flies (`flylord`) | Wing Beat | Hatching Crown | Two Clouds | Maggot Wheel | Left Wing | The last fly struggles to carry the crown and drops it. |
| The Honey Wagon (`honeywagon`) | Leaning Cab | Split Weld | Loose Hoses | Uncontrolled Explosion | Hose | The tank folds like an accordion and lets out one tiny fart. |
| Rotten Johnny (`rocker`) | Power Chord | Snapped String | Guitar Solo | Encore | Amp | He smashes the guitar, then tenderly packs every splinter. |
| The Porta-Titan (`portatitan`) | Nine Doors | Row of Seats | Tanks Overflow | Falling Dominoes | Corner Stall | The one remaining door opens and a very patient customer walks out. |

## Greasy Diner
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Dot, Night Shift (`waitress`) | Dark Streak | Boiling Over | Second Tray | Last Call | Coffee Pot | She catches every dish, then her gum pops and breaks one. |
| Chef Salmonella (`chef`) | Pancake Toss | Hot Pan | Apron on Fire | Flip the Stove | Oven Mitt | A kitchen bell rings. He plates his own hat. |
| The Deep Fryer (`fryer`) | Bubbling Traps | It Boils Over | Loose Coil | Grease Fire | Basket | One perfectly cooked fry rises on the basket. |
| Mister Patty (`patty`) | Squeezed Bun | Lost Toppings | Pickle Skid | Naked and Furious | Cheese Cape | He lands on a plate with a little WELL DONE flag. |
| Tuesday's Meatloaf (`meatloaf`) | Hidden Lump | Second Helping | On Mold Stalks | The Fourth Week | Serving Fork | The cafeteria slides a fresh date label over the old one. |
| The Bottomless Buffet (`buffet`) | Conveyor | Second Belt | Floating Tables | The Sneeze Guard | Serving Tray | A mint drops onto a plate with the bill. |

## The Gross-ery Store
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Butcher (`butcher`) | Reflection | Sharpening | Sliding Strips | Closing Cuts | Cleaver | A deli ticket prints his number as he sits down. |
| The Sample Lady (`sampler`) | Toothpick Flick | Overturned Tray | Spinning Tray | Everything Must Be Tasted | Sample Tray | She takes one bite and discreetly spits it into a napkin. |
| The Poopond Queen (`queen`) | Cavernous Purse | Double Coupons | Along the Dotted Line | Clearance Sale | Coupon Book | A receipt unrolls to reveal she saved one cent. |
| Unlicensed Forklift (`forklift`) | Center Line | Shifting Load | One Fork Down | No Brakes | Left Fork | A tiny laminated license floats down marked PENDING. |
| Self-Checkout (`checkout`) | Please Scan Your Item | It Needs Approval | Stuck Cash Drawer | Total System Error | Receipt Printer | A mile of paper prints a request to rate the experience. |
| The Store Manager (`manager`) | Staff to Aisle Four | Cart Train | Closing the Shutter | He Closes the Store | Radio | His own name tag flips to TRAINEE. |
| The Last Rotisserie Chicken (`rotisserie`) | Slow Turn | Broken Clamp | Off the Spit | Extra Crispy | Spit | A plastic dome drops over the empty spit. The chicken has escaped. |
| Black Friday (`blackfriday`) | Discount Sign | Toppling Televisions | Sea of Receipts | One Beige Sweater | Lead Cart | A lone customer brings the sweater back. |

## The Sewers
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Exterminator (`exterminator`) | Widening Mist | Jammed Trigger | Blown Mask | Fogs the Whole Tunnel | Tank | A cockroach walks off carrying his mask. |
| The Pipe Dream (`pipes`) | Gauge Needle | Leaking Elbows | Opposite Valves | Pressure: Yes | Valve | One plumber’s washer hits the floor and everything stops. |
| The Fatberg (`sludge`) | Slow Digestion | Belly Swell | Embedded Junk | Three Belches | Bottle Cap | Everything drains away except a single wet wipe. |
| The Loo Kraken (`kraken`) | Grabbing Arm | Through the Floor | Braided Sweep | The Final Flush | Tentacle | One last tentacle reaches back to flush. |
| King Rat (`ratking`) | Twitching Whiskers | The Extended Family | Follow the Crown | Every Rat by Name | Scepter | He starts a roll call. The last rat turns off the light. |
| The Main Line (`mainline`) | Three Mouths | Reversed Pressure | Branch Pipes | Total Clog | Shutoff Valve | A tiny rubber duck pops free and the whole system drains. |

## Public Beach Toilet
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Sunburnt Steve (`sunburn`) | Hot Sand | Peeling | Steaming Shoulders | Chasing Shade | Sunscreen | A tiny umbrella opens over him just a little too late. |
| The Big Baby (`baby`) | Pacifier Point | Loose Tabs | Heel Kicks | Full Tantrum | Diaper Tab | He falls asleep mid-scream. The pacifier squeaks once. |
| King of the Sandcastle (`sandcastle`) | Drawbridge | Falling Tower | Filling Moat | The Tide Comes In | Corner Tower | A child-sized bucket lifts away and leaves a perfect miniature castle. |
| Moby Dookie (`whale`) | Breach | Thar He Blows | Rolling Over | The Deep End | Harpoon | He finally returns the captain’s leg, freshly polished. |
| The Brown Tide (`browntide`) | Bobbing Seat | Teeth in the Crest | The Undertow | The Last Breaker | Yacht Seat | The water retreats and leaves a yacht key on the shore. |

## Public Stool
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Cannonball Carl (`carl`) | Nose Pinch | Slipping Trunks | Springboard | From the High Board | Goggles | He surfaces proudly with the diving score stuck to his forehead. |
| Aqua Doris (`doris`) | Count to Eight | Turn Up the Tape | Switch Sides | Final Burn | Pool Noodle | She finishes the routine and politely waits for applause. |
| The Lifeguard (`lifeguard`) | Rescue Throw | Adult Swim | Reel It In | Out of the Pool | Whistle | He performs CPR on his own deflated buoy. |
| The Slippery Slope (`slide`) | Down the Bend | Split Seam | Rolling Loop | Full Tube | Inner Tube | It slowly deflates until a single squeaky step remains. |
| The Filter (`filter`) | Intake | Something Is Stuck | Slipping Belt | Backwash | Grate | A hairball rolls out and the service light turns green. |
| The Warm Spot (`warmspot`) | Drifting Closer | It Spreads | Somewhere Else | It Was You | Bubble | Every swimmer simultaneously points at someone else. |
| Quackzilla (`quackzilla`) | Belly Squeak | Glowing Beak | The Bath Overflows | Open Valve | Air Valve | A tiny hand reaches in and puts the deflated duck on the bath mat. |

## Frozen Outhouse
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Emperor (`penguin`) | Raised Flipper | Snowflake Formation | March of the Colony | Belly First | Scepter | He stands up, bows and slides away by accident. |
| Sven, Ski Instructor (`skier`) | Pole Plant | Broken Circle | Lost Ski | Avalanche Line | Left Ski | The loose ski returns and neatly clips itself back on. |
| Gone Fishing Gus (`icefisher`) | Bobbing Lure | Something on the Line | Dark Shape | The Ice Gives Way | Fishing Rod | He proudly poses with a photograph of a boot. |
| The Ice Machine (`resurfacer`) | Polished Strip | Gouged Ice | Loose Brush | Perfectly Smooth | Side Brush | It buffs its own reflection and falls through. |
| The Abominable Blowman (`yeti`) | Tickly Nose | Shedding | Snowbanks | Whiteout Sneeze | Left Mitten | He shivers and knits a scarf from the shed fur. |
| Mister Drippy (`icecream`) | Sliding Scoop | Brain Freeze | Runaway Cherry | Meltdown | Cherry | He melts into a puddle under a sign promising no refunds. |
| The Woolly Dumpmoth (`dumpmoth`) | Tusk Tracks | Loose Ceiling | Meltwater | The Final Glacier | Left Tusk | He unfreezes, looks around and asks for privacy. |

## Haunted Bathroom
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Chad, Ghost Hunter (`ghosthunter`) | Meter Spike | It Is Behind Him | Spun Around | Going Live | Camera | He replays the footage and finally sees what was behind him. |
| Two-Ply the Mummy (`mummy`) | Pulled Taut | He Unravels | Perforations | Nothing Under There | Loose End | The cardboard tube rolls off alone and bumps into a wall. |
| Count Flushula (`count`) | Red Eyes | Cloud of Bats | Torn Wing | Before Sunrise | Cape Clasp | He turns into a bat and flies straight into a closed lid. |
| The Haunted Bathtub (`tub`) | Tilted Waterline | Angry Ducks | Both Taps | It Drains Itself | Left Tap | A ghostly hand reaches up for a towel. |
| The Phantom Flusher (`phantom`) | Rippling Bowl | False Flushers | Rattling Lid | All of the Toilets | Ghostly Chain | The last lid closes on the tail of his cloak. |
| Bloody Larry (`larry`) | Breath on the Glass | Broken Mirror | Crossed Frames | Seven Years Bad Luck | Mirror Frame | He tapes the mirror back together and puts up an OUT OF ORDER sign. |
| The Grim Wiper (`grimwiper`) | Flickering Roll | Bright Perforation | The Unprinted Margin | The Last Sheet | Scythe Blade | He finds a spare roll in his sleeve and looks mortified. |

## Unicorn Powder Room
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Gingerbread Gary (`gingerbread`) | Crumb Trail | He Loses an Arm | Backward Arm | Half Baked | Icing Arm | He tries to glue himself together with frosting and eats the glue. |
| The Gumball Machine (`gumball`) | Turn the Crank | Cracked Glass | Loose Gumballs | It Empties Itself | Crank | A coin comes out instead of a gumball. |
| The Wedding Cake (`cake`) | Icing Cage | Falling Tier | Serving Knife | Three Tiers Down | Cake Topper | The toppers run off together carrying the last slice. |
| Princess Sparklebutt (`unicorn`) | Sparkle Charge | Mirror Ponies | Living Mane | Rainbow in the Dark | Golden Horn | She sneezes, turns pastel again and hides behind her tail. |
| The Tooth Fairy (`tooth`) | Matching Sparkle | Extraction | False Wings | The Whole Jaw | Tooth Necklace | She leaves a coin, reads the fine print and takes it back. |
| The Sugar Crash (`sugarcrash`) | Sugar High | Syrup Jets | The Grin Sags | The Crash | Gummy Arm | One gummy bear crawls out and immediately takes a nap. |

## The Craps Table
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Pit Boss (`pitboss`) | Chip Flick | Velvet Gate | Spotlights | Six Signals | Cufflink | He quietly removes his badge and gets in line to cash out. |
| Lady Bad Luck (`ladyluck`) | Bent Corner | Two False Dealers | Loaded Dice | All Bets Are Off | Marked Deck | She draws a joker and demands a reshuffle. |
| The Great Flushini (`magician`) | Flipped Hat | Sawn in Half | Endless Handkerchief | The Grand Finale | Magic Wand | A rabbit pulls him into the hat. |
| The Hard Eight (`hardeight`) | Missing Pip | Split the Pair | Right-Angle Roll | Box Cars | Lower Die | One die lands on its corner. The other gently tips it over. |
| The Big One (`bigone`) | Rocking Buckle | A Piece Breaks Off | Pressure Bulge | Here It Comes | Belt Buckle | A tiny number two flag rises out of the rubble. |
| The House (`house`) | Active Doorway | The Odds Change | Rolling Carpet | House Edge | Neon Sign | One window opens for the first time since 1931. |
| The Whale (`highroller`) | Falling Stacks | Double the Wager | Islands of Chips | All In | Stack of Chips | A dealer quietly slides him a bus voucher. |

## Orbital Lavatory
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| Major Leak (`astronaut`) | Thruster Burst | Popped Seams | Inflated Glove | Oxygen: Low | Jetpack | He drifts away chasing his own glove. |
| The Vacuum Toilet (`vactoilet`) | Suction Cone | Seat Snap | Extended Hose | Suction: Illegal | Intake Hose | It swallows its own handle and politely shuts. |
| The Mothership (`ufo`) | Tracking Beam | Loose Specimens | Damaged Tractor | Self-Destruct | Hull Panel | The escape pod is a tiny flying toilet. |
| The Meteor Shower (`meteorshower`) | Tilted Head | Cold Tap Off | Swivelling Nozzles | Extinction Level | Cold Tap | A single lukewarm drop takes forever to fall. |
| The Black Hole (`blackhole`) | Tilted Disk | It Starts to Feed | Orbiting Toilets | Collapsing Supernova | Captured Moon | It vanishes with the sound of a very small flush. |
| H.A.L. Two-Ply (`hal`) | Tracking Lines | Pod Bay Doors | The Dead Sensor | Singing | Memory Card | The lens dims and a tiny thermal printer asks for a courtesy flush. |
| Uranus (`uranus`) | Missing Moon | The Dark Stripe | Bright Pole | Two Moons in Line | Smallest Moon | The rings settle into the shape of a very offended mouth. |

## World Wide Wipe
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Loading Wheel (`loading`) | Dark Segment | 99 Percent | Running Backward | Not Responding | Segment | It reaches 100%, sighs and resets to zero. |
| The Internet Troll (`troll`) | Incoming Message | Alternate Accounts | Feeding Time | ALL CAPS | Glasses | His mother unplugs the router. |
| The Firewall (`firewall`) | Loose Brick | All Ports Closed | Cool Brick | Burning Up | Padlock | A tiny dialog politely asks whether to allow fire. |
| The Blue Screen (`bluescreen`) | Progress Bar | Two Windows | Dumping Memory | Fatal Exception | Error Window | A single pixel offers technical support. |
| The Dead Pixel (`deadpixel`) | Next Position | Spreading | Color Shift | Zero by Zero | Corner | The dot disappears, then reappears one pixel to the left. |
| The Browser History (`history`) | Printed Trail | Open Tabs | Autocomplete | It Tells Everyone | Bookmark | A popup claims everything was cleared. A tiny backup folder winks. |
| The Cloud (`thecloud`) | Falling Blocks | Lightning Progress | Syncing | Giant Attachment | Server Rack | The sky clears except for a little warning that storage is full. |

## Bathroom of the Damned
| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Ghost Pepper (`pepper`) | Quivering Stem | Seeds Come Out | Second Flame | The Second Burn | Stem | It gulps milk and turns into a bell pepper. |
| Cerbowlus (`cerberus`) | Growl, Bite, Spit | On the Chain | Off the Leash | Every Head for Itself | Middle Collar | Three collars drop into the porcelain and one tiny puppy climbs out. |
| The Hand Dryer (`dryer`) | Sensor Blink | Turbo | Hanging by One Screw | It Never Turns Off | Mounting Screw | It stops, senses its own fallen screw and starts again. |
| The Lord of Burn (`devil`) | Tail Hook | Imp Drop | Wing by Wing | Nine Embers | Tail | He tries to blow out his tail and makes it worse. |
| The Ferryman (`ferryman`) | Sweep the Oar | Leaking Hull | One Empty Seat | Last Crossing | Lantern | He checks his pockets, finds a moth, and somebody pulls the plug. |
| Nana Beelzebub (`nana`) | Ladlefuls | She Insists | Full Spoon | Third Helping | Ladle | She packs the leftovers and makes you take them home. |
| Number Three (`numberthree`) | One Head Awake | Heads Two and Three | The Quiet Head | All Three Agree | Left Horn | The three heads bow. A fourth knock comes from beneath the floor. Source review · Butt Survivors boss map (1).zip · run-data.mjs, run-lore.mjs, run-crapendium.mjs, run-dossier.mjs, run-boss.mjs, run-sim.mjs and run-monsters.mjs. Mechanics are based on code inspection. Proposed fights have not been implemented or playtested. |

## Commodus
Eight scheduled bosses instead of five or six, at 3:00, 6:00, 9:00, 13:00, 17:00, 21:00, 25:00 and 29:00. Typhon comes at 40:00. The times are in the stage's own `slots` in `run-data.mjs`.

| Boss | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Loose part | How it goes |
|---|---|---|---|---|---|---|
| The Human Condition (`humancondition`) | Dotted Line | Two Machines at Once | Lanyard on a Mission | Just One More Spin | Payout Ticket | The machine pays him one cent. He goes straight back to sleep. |
| The Seat Saver (`seatsaver`) | Handbag Down the Aisle | Cardigan Across Two Seats | In Order of Arrival | Party of Four | Handbag | Her three friends finally arrive. There is no seat left. |
| The Slot Technician (`slottech`) | Service Panel | Signal Test | Breakers in Sequence | Off and On Again | Key Ring | He turns it off and on again. The statues open their eyes. |
| Hermes (`hermes`) | Express Lane | Snagged Ribbon | Three Stops | Final Delivery Attempt | Left Wing | He is folded into a parcel and mailed through the redemption slot. |
| Midas (`midas`) | Golden Handshake | Liquid Assets | Touches His Own Backside | Everything He Touches | Gold Ring | He is one solid piece now, and wears a sign: out of change. |
| Medusa (`medusa`) | Two of a Kind | Right-Angle Glance | Six Awake, One Asleep | Set in Stone | Hand Mirror | She sees herself in the mirror, turns to marble and chips a nail. |
| Atlas (`atlas`) | Reel Down the Lane | Split Barrel | Mind the Center Seam | Dropping the World | Middle Reel | He sits down on the barrel at last. It rolls away with him. |
| Zeus (`zeus`) | Lane, Direction, Strike | Lever Torn Off | Three Bolts, Two Columns | Emergency Flush | Golden Lever | He pulls the wrong lever. The crown lands on the seat. |
| Hades (`hades`) | Follow the Money | Punched Hole | Paid in Full | Closing the Books | Ledger | The last receipt has his own name on it. The book shuts on his tie. |
| Typhon (`typhon`) | One Head Sleeps | Reels Off the Axle | Wave, Lane, Coin | Counter Runs to Zero | Loose Fang | The counter stops at zero and prints a ticket for one free bathroom visit. |
