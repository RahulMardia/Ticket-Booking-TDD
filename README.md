# TicketBookingTDD

------------------------|---------|----------|---------|---------|------------------------------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s                              
------------------------|---------|----------|---------|---------|------------------------------------------------
All files               |   90.37 |    71.84 |   94.87 |   90.09 |                                                
 src                    |     100 |      100 |     100 |     100 |                                                
  app.ts                |     100 |      100 |     100 |     100 |                                                
 src/config             |      50 |    43.75 |       0 |      50 |                                                
  env.ts                |      50 |    43.75 |       0 |      50 | 25-30                                          
 src/controllers        |     100 |      100 |     100 |     100 |                                                
  booking.controller.ts |     100 |      100 |     100 |     100 |                                                
  event.controller.ts   |     100 |      100 |     100 |     100 |                                                
  user.controller.ts    |     100 |      100 |     100 |     100 |                                                
 src/middleware         |      70 |       70 |     100 |   68.96 |                                                
  auth.middleware.ts    |   93.75 |      100 |     100 |   93.75 | 24                                             
  error.middleware.ts   |   42.85 |       25 |     100 |   38.46 | 20-43                                          
 src/models             |     100 |      100 |     100 |     100 |                                                
  Booking.ts            |     100 |      100 |     100 |     100 |                                                
  Event.ts              |     100 |      100 |     100 |     100 |                                                
  User.ts               |     100 |      100 |     100 |     100 |                                                
 src/routes             |     100 |      100 |     100 |     100 |                                                
  auth.routes.ts        |     100 |      100 |     100 |     100 |                                                
  booking.routes.ts     |     100 |      100 |     100 |     100 |                                                
  event.routes.ts       |     100 |      100 |     100 |     100 |                                                
  health.routes.ts      |     100 |      100 |     100 |     100 |                                                
 src/services           |   89.77 |    77.92 |     100 |   89.02 |                                                
  auth.service.ts       |     100 |      100 |     100 |     100 |                                                
  booking.service.ts    |   90.74 |       80 |     100 |      90 | 39,53-54,94,108                                
  event.service.ts      |   85.71 |    72.54 |     100 |    84.7 | 30,54,58,85-86,106,114,127,150,163,170,177,186 
 src/utils              |     100 |      100 |     100 |     100 |                                                
  AppError.ts           |     100 |      100 |     100 |     100 |                                                
  asyncHandler.ts       |     100 |      100 |     100 |     100 |                                                
  jwt.ts                |     100 |      100 |     100 |     100 |                                                
  password.ts           |     100 |      100 |     100 |     100 |                                                
------------------------|---------|----------|---------|---------|------------------------------------------------
Test Suites: 12 passed, 12 total
Tests:       50 passed, 50 total
Snapshots:   0 total
Time:        34.677 s
Ran all test suites.