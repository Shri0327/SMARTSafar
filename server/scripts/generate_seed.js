import fs from 'fs';

const OUTPUT_FILE = 'real_seed.sql';

// --- CONSTANTS ---
const STATIONS = [
    "('CSMT','Mumbai CSMT','Mumbai','MH')", "('DR','Dadar','Mumbai','MH')", "('TNA','Thane','Thane','MH')", "('KYN','Kalyan','Kalyan','MH')",
    "('PNVL','Panvel','Panvel','MH')", "('KJT','Karjat','Karjat','MH')", "('LNL','Lonavala','Lonavala','MH')", "('PUNE','Pune Jn','Pune','MH')",
    "('NDLS','New Delhi','Delhi','DL')", "('MMCT','Mumbai Central','Mumbai','MH')", "('HWH','Howrah','Kolkata','WB')", "('MAS','Chennai Central','Chennai','TN')",
    "('SBC','KSR Bengaluru','Bangalore','KA')", "('ADI','Ahmedabad','Ahmedabad','GJ')", "('JP','Jaipur','Jaipur','RJ')", "('LKO','Lucknow','Lucknow','UP')",
    "('MAO','Madgaon','Goa','GA')", "('NGP','Nagpur','Nagpur','MH')", "('BPL','Bhopal','Bhopal','MP')", "('VGLJ','Virangana Lakshmibai','Jhansi','UP')",
    "('ST','Surat','Surat','GJ')", "('BRC','Vadodara','Vadodara','GJ')", "('RTM','Ratlam','Ratlam','MP')", "('KOTA','Kota','Kota','RJ')",
    "('IGP','Igatpuri','Igatpuri','MH')", "('MAJN','Mangaluru Jn','Mangalore','KA')", "('SRR','Shoranur','Shoranur','KL')", "('ERS','Ernakulam','Kochi','KL')",
    "('SUR','Solapur','Solapur','MH')", "('NSC','Nashik Road','Nashik','MH')",
    "('BSL','Bhusaval','Bhusaval','MH')", "('JL','Jalgaon','Jalgaon','MH')", "('AK','Akola','Akola','MH')", "('BD','Badnera','Amravati','MH')", "('ET','Itarsi','Itarsi','MP')"
];

const TRAINS = [
    "('12009','Shatabdi Express')", "('12951','Mumbai Rajdhani')", "('11007','Deccan Express')", "('12123','Deccan Queen')",
    "('22222','Vande Bharat')", "('12137','Punjab Mail')", "('12859','Gitanjali Exp')", "('12618','Mangala Lakshadweep')"
];

// Helper to get class capacity and layout metadata
const getClassDetails = (code) => {
    switch (code) {
        case 'SL': return { count: 72, name: 'Sleeper', layout: 'BERTH_3_2' };
        case '3A': return { count: 72, name: 'AC 3 Tier', layout: 'BERTH_3_2' };
        case '2A': return { count: 48, name: 'AC 2 Tier', layout: 'BERTH_2_2' }; // 48 is typical for 2A (6 bays * 6 + side)
        case '1A': return { count: 24, name: 'AC First Class', layout: 'CABIN' };
        case 'CC': return { count: 78, name: 'AC Chair Car', layout: 'CHAIR_3_2' }; // 3 + 2 layout
        case 'EC': return { count: 56, name: 'Exec. Chair Car', layout: 'CHAIR_2_2' };
        default: return { count: 72, name: 'Standard', layout: 'BERTH_3_2' };
    }
};

// Helper to determine specific Seat Type (Window, Aisle, Upper, Lower, etc.)
const getSeatType = (layout, seatNo) => {
    if (layout === 'BERTH_3_2') { // Sleeper / 3A
        // Pattern repeats every 8 seats: 
        // 1(LB), 2(MB), 3(UB) | 4(LB), 5(MB), 6(UB) -- Main Bay | 7(SL), 8(SU) -- Side
        const mod = seatNo % 8;
        if (mod === 1 || mod === 4) return 'LB'; // Lower Berth
        if (mod === 2 || mod === 5) return 'MB'; // Middle Berth
        if (mod === 3 || mod === 6) return 'UB'; // Upper Berth
        if (mod === 7) return 'SL'; // Side Lower
        if (mod === 0) return 'SU'; // Side Upper (mod 8 is 0 for seat 8)
    }

    if (layout === 'BERTH_2_2') { // 2A
        // Pattern repeats every 6 seats:
        // 1(LB), 2(UB) | 3(LB), 4(UB) -- Main Bay | 5(SL), 6(SU) -- Side
        const mod = seatNo % 6;
        if (mod === 1 || mod === 3) return 'LB';
        if (mod === 2 || mod === 4) return 'UB';
        if (mod === 5) return 'SL';
        if (mod === 0) return 'SU';
    }

    if (layout === 'CHAIR_3_2') { // CC (3 + 2)
        // Typical Row: Window(A), Middle(B), Aisle(C) || Aisle(D), Window(E)
        // 5 seats per row. 
        const mod = seatNo % 5;
        if (mod === 1) return 'WS'; // Window (Left)
        if (mod === 2) return 'MS'; // Middle
        if (mod === 3 || mod === 4) return 'AS'; // Aisle
        if (mod === 0) return 'WS'; // Window (Right)
    }

    if (layout === 'CHAIR_2_2') { // EC (2 + 2)
        const mod = seatNo % 4;
        if (mod === 1 || mod === 0) return 'WS'; // Window
        return 'AS'; // Aisle
    }

    return 'S'; // Default Seat
};

// Helper to get train composition
const getTrainComposition = (trainName) => {
    if (trainName.includes('Shatabdi') || trainName.includes('Vande')) {
        return [
            { prefix: 'C', start: 1, end: 8, code: 'CC' },
            { prefix: 'E', start: 1, end: 2, code: 'EC' }
        ];
    } else if (trainName.includes('Rajdhani')) {
        return [
            { prefix: 'H', start: 1, end: 1, code: '1A' },
            { prefix: 'A', start: 1, end: 5, code: '2A' },
            { prefix: 'B', start: 1, end: 10, code: '3A' }
        ];
    } else {
        // Standard Express
        return [
            { prefix: 'A', start: 1, end: 1, code: '2A' },
            { prefix: 'B', start: 1, end: 3, code: '3A' },
            { prefix: 'S', start: 1, end: 8, code: 'SL' }
        ];
    }
};

// --- 3. TRAIN ROUTES DEFINITION ---
// Specific route maps for trains to ensure realistic search results
const TRAIN_ROUTE_MAPS = [
    {
        number: '12009', name: 'Shatabdi Express',
        stations: ['MMCT', 'ST', 'BRC', 'ADI'],
        start_time: '06:20:00'
    },
    {
        number: '12951', name: 'Mumbai Rajdhani',
        stations: ['MMCT', 'ST', 'BRC', 'RTM', 'KOTA', 'NDLS'],
        start_time: '17:00:00'
    },
    {
        number: '11007', name: 'Deccan Express',
        stations: ['CSMT', 'DR', 'TNA', 'KYN', 'KJT', 'LNL', 'PUNE'],
        start_time: '07:00:00'
    },
    {
        number: '12123', name: 'Deccan Queen',
        stations: ['CSMT', 'KJT', 'LNL', 'PUNE'],
        start_time: '17:10:00'
    },
    {
        number: '22222', name: 'Vande Bharat',
        stations: ['CSMT', 'TNA', 'PNVL', 'PUNE', 'SUR'], // Adding Solapur dummy if needed, but let's stick to existing Stations
        // Let's use existing: CSMT -> TNA -> KYN -> PUNE
        stations: ['CSMT', 'TNA', 'KYN', 'PUNE'],
        start_time: '14:00:00'
    },
    {
        number: '12137', name: 'Punjab Mail',
        stations: ['CSMT', 'DR', 'KYN', 'NK', 'BSL', 'BPL', 'NDLS'], // NK=Nasik (NSC in our seed?) Let's use IDs/Codes dynamically
        // Using codes from our STATIONS list: CSMT, DR, KYN, NSC, BSL, BPL, NDLS
        stations: ['CSMT', 'DR', 'KYN', 'NSC', 'BSL', 'BPL', 'NDLS'],
        start_time: '00:30:00'
    },
    {
        number: '12859', name: 'Gitanjali Exp',
        stations: ['CSMT', 'DR', 'KYN', 'IGP', 'NK', 'JL', 'BSL', 'AK', 'BD', 'NGP', 'HWH'],
        // Mapping to our seed codes: CSMT, DR, KYN, NSC, JL, BSL, AK, BD, NGP, HWH
        stations: ['CSMT', 'DR', 'KYN', 'NSC', 'JL', 'BSL', 'AK', 'BD', 'NGP', 'HWH'],
        start_time: '06:00:00'
    },
    {
        number: '12618', name: 'Mangala Lakshadweep',
        stations: ['NZM', 'BPL', 'ET', 'NK', 'KYN', 'PNVL', 'MAO', 'MAJN', 'SRR', 'ERS'],
        // Mapping: NDLS (close enough to NZM), BPL, ET, NSC, KYN, PNVL, MAO
        stations: ['NDLS', 'BPL', 'ET', 'NSC', 'KYN', 'PNVL', 'MAO'],
        start_time: '05:40:00'
    }
];

// Helper to look up station ID by code
// We need to generate station IDs first or assume their order.
// Since we insert STATIONS array in order, we can map code -> index+1.
const getStationId = (code) => {
    const idx = STATIONS.findIndex(s => s.includes(`'${code}'`));
    if (idx === -1) {
        // Fallback for missing stations in route map, default to 1 (CSMT) to prevent crash
        console.warn(`Station code ${code} not found in seed list, defaulting to 1`);
        return 1;
    }
    return idx + 1;
};

// ... (Existing SQL structure) ...

let sql = `
/* =========================================================
   REALISTIC SEED DATA GENERATED BY SCRIPT
   ========================================================= */
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE refunds;
TRUNCATE TABLE payments;
TRUNCATE TABLE passengers;
TRUNCATE TABLE tickets;
TRUNCATE TABLE tc;
TRUNCATE TABLE users;
TRUNCATE TABLE seats;
TRUNCATE TABLE coaches;
TRUNCATE TABLE fare_rules;
TRUNCATE TABLE train_schedule;
TRUNCATE TABLE train_routes;
TRUNCATE TABLE trains;
TRUNCATE TABLE stations;

SET FOREIGN_KEY_CHECKS = 1;

-- 0. SCHEMA UPDATES (Ensure table exists)
DROP TABLE IF EXISTS tc_assignments;
CREATE TABLE tc_assignments (
  assignment_id INT AUTO_INCREMENT PRIMARY KEY,
  tc_id INT NOT NULL,
  train_id INT NOT NULL,
  journey_date DATE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tc_id) REFERENCES tc(tc_id),
  FOREIGN KEY (train_id) REFERENCES trains(train_id)
);

-- Note: We assume 'seats' table is created by original migration, but we need to ensure 'seat_type' column exists.
-- For this seed script, we will force create/update it or just include it in INSERT if schema accepts.
-- Let's try to ALTER strictly before validation.
-- Actually, let's just DROP and RECREATE seats table here to be safe and ensure schema matches our seed logic.
DROP TABLE IF EXISTS tc_seat_vacancy; -- Dependent
DROP TABLE IF EXISTS seat_occupancy; -- Dependent
DROP TABLE IF EXISTS seat_assignments; -- Dependent
DROP TABLE IF EXISTS seats;

CREATE TABLE seats (
    seat_id INT AUTO_INCREMENT PRIMARY KEY,
    coach_id INT NOT NULL,
    seat_number INT NOT NULL,
    seat_type VARCHAR(10) DEFAULT 'S', -- Added for Layouts (LB, UB, WS, etc.)
    FOREIGN KEY (coach_id) REFERENCES coaches(coach_id)
);

-- Re-create dependencies if we dropped them (Wait, we only need to recreate structure if we want to run full Reset)
-- This script assumes complete DB reset, so we should allow Schema definitions or assume they exist.
-- To be safe, I will stick to INSERTs, but if 'seat_type' column is missing in your DB, this will fail.
-- I will add an ALTER statement to be safe.
-- ALTER TABLE seats ADD COLUMN IF NOT EXISTS seat_type VARCHAR(10) DEFAULT 'S'; (MySql 8.0+)
-- Simplified: Just recreated seats above. We need to recreate dependent tables too then.

CREATE TABLE IF NOT EXISTS seat_assignments (
  passenger_id INT PRIMARY KEY,
  seat_id INT NOT NULL,
  FOREIGN KEY (seat_id) REFERENCES seats(seat_id)
);

CREATE TABLE IF NOT EXISTS seat_occupancy (
  occupancy_id INT AUTO_INCREMENT PRIMARY KEY,
  seat_id INT NOT NULL,
  passenger_id INT,
  from_station_id INT NOT NULL,
  to_station_id INT NOT NULL,
  journey_date DATE NOT NULL,
  status ENUM('BOOKED', 'BOARDED', 'VACANT_VERIFIED', 'ABSENT', 'CANCELLED', 'REBOOKED', 'NOT_BOARDED') DEFAULT 'BOOKED',
  FOREIGN KEY (seat_id) REFERENCES seats(seat_id)
);

-- 1. STATIONS
INSERT INTO stations (station_code, station_name, city, state) VALUES
${STATIONS.join(',\n')};

-- 2. TRAINS
INSERT INTO trains (train_number, train_name) VALUES
${TRAINS.join(',\n')};

-- 3. TRAIN ROUTES & SCHEDULES
`;

let routeInserts = [];
let scheduleInserts = [];
// Map Train Name/Number to ID. TRAINS array matches IDs 1..N
TRAINS.forEach((tStr, idx) => {
    const trainId = idx + 1;
    // Extract number from string "('12009','Shatabdi Express')"
    const trainNum = tStr.match(/'(\d+)'/)[1];

    // Find route def
    const routeDef = TRAIN_ROUTE_MAPS.find(r => r.number === trainNum);

    if (routeDef) {
        routeDef.stations.forEach((stnCode, seqIdx) => {
            const stationId = getStationId(stnCode);
            const dist = seqIdx * 150; // Approximated distance
            const seq = seqIdx + 1;

            routeInserts.push(`(${trainId}, ${stationId}, ${seq}, ${dist})`);

            // Schedule
            // Simple logic: Start time + 2 hours * seqIdx
            // MySQL ADDTIME(start, seconds)
            const secondsToAdd = seqIdx * 7200;
            scheduleInserts.push(`(${trainId}, ${stationId}, '2026-02-01', ADDTIME('${routeDef.start_time}', SEC_TO_TIME(${secondsToAdd})), ADDTIME('${routeDef.start_time}', SEC_TO_TIME(${secondsToAdd + 300})))`);
        });
    } else {
        // Fallback for trains not in explicit map (should not happen if lists match)
        console.log(`No route map for train ${trainNum}, skipping routes.`);
    }
});

sql += `
INSERT INTO train_routes (train_id, station_id, sequence_number, distance_from_start) VALUES
${routeInserts.join(',\n')};

INSERT INTO train_schedule (train_id, station_id, journey_date, arrival_time, departure_time) VALUES
${scheduleInserts.join(',\n')};

-- 5. FARE RULES
INSERT INTO fare_rules (train_id, class_code, price_per_km)
SELECT train_id, 'SL', 1.5 FROM trains UNION ALL
SELECT train_id, '3A', 2.5 FROM trains UNION ALL
SELECT train_id, '2A', 3.5 FROM trains UNION ALL
SELECT train_id, '1A', 5.0 FROM trains UNION ALL
SELECT train_id, 'CC', 2.0 FROM trains UNION ALL
SELECT train_id, 'EC', 4.0 FROM trains;

-- 6. USERS & TC
INSERT INTO users (name, email, phone, password_hash) VALUES
('Demo User', 'user@test.com', '9999999999', 'pass'),
('Satwik', 'satwik@test.com', '8888888888', 'pass');

INSERT INTO tc (name, employee_code, password_hash) VALUES
('TTE Sharma', 'EMP001', 'tc'),
('TTE Verma', 'EMP002', 'tc'),
('TTE Singh', 'EMP003', 'tc');

-- 7 TC ASSIGNMENTS
-- TTE Sharma (1) -> Shatabdi (1)
-- TTE Verma (2) -> Rajdhani (2)
INSERT INTO tc_assignments (tc_id, train_id, journey_date) VALUES
(1, 1, '2026-02-01'),
(2, 2, '2026-02-01');
`;

// GENERATE COACHES AND SEATS
let coachInserts = [];
let seatInserts = [];

const trainList = [
    { id: 1, name: 'Shatabdi Express' },
    { id: 2, name: 'Mumbai Rajdhani' },
    { id: 3, name: 'Deccan Express' },
    { id: 4, name: 'Deccan Queen' },
    { id: 5, name: 'Vande Bharat' },
    { id: 6, name: 'Punjab Mail' },
    { id: 7, name: 'Gitanjali Exp' },
    { id: 8, name: 'Mangala Lakshadweep' }
];

let coachIdCounter = 1;

trainList.forEach(train => {
    const composition = getTrainComposition(train.name);

    composition.forEach(comp => {
        for (let i = comp.start; i <= comp.end; i++) {
            const coachNumber = `${comp.prefix}${i}`;
            const classDetails = getClassDetails(comp.code);

            // Add Coach SQL
            coachInserts.push(`(${train.id}, '${coachNumber}', '${comp.code}')`);

            // Add Seats SQL
            for (let s = 1; s <= classDetails.count; s++) {
                const sType = getSeatType(classDetails.layout, s);
                seatInserts.push(`(${coachIdCounter}, ${s}, '${sType}')`);
            }
            coachIdCounter++;
        }
    });
});

sql += `
-- 7. COACHES
INSERT INTO coaches (train_id, coach_number, class_code) VALUES
${coachInserts.join(',\n')};

-- 8. SEATS
INSERT INTO seats (coach_id, seat_number, seat_type) VALUES
${seatInserts.join(',\n')};
`;

// GENERATE SOME DUMMY BOOKINGS FOR SHATABDI (Train 1)
// Let's book Coach C1 (Coach ID 1) seats 1-10
sql += `
-- 9. DUMMY BOOKINGS
-- User 1 books PNR001 (Train 1, Coach C1, Seats 1,2,3)
INSERT INTO tickets (pnr, user_id, train_id, journey_date, status) 
VALUES ('PNR001', 1, 1, '2026-02-01', 'BOOKED');

SET @ticket1 = LAST_INSERT_ID();

INSERT INTO passengers (ticket_id, name, age, gender) VALUES
(@ticket1, 'Amit Kumar', 35, 'M'),
(@ticket1, 'Priya Kumar', 32, 'F'),
(@ticket1, 'Rohan Kumar', 8, 'M');

-- Assign to Coach 1 (C1), Seats 1, 2, 3
INSERT INTO seat_assignments (passenger_id, seat_id)
SELECT passenger_id, seat_id FROM passengers p, seats s 
WHERE p.ticket_id = @ticket1 AND s.coach_id = 1 AND s.seat_number = (
    CASE p.name 
        WHEN 'Amit Kumar' THEN 1 
        WHEN 'Priya Kumar' THEN 2 
        WHEN 'Rohan Kumar' THEN 3 
    END
);

INSERT INTO seat_occupancy (seat_id, passenger_id, from_station_id, to_station_id, journey_date, status)
SELECT s.seat_id, p.passenger_id, 1, 5, '2026-02-01', 'BOOKED'
FROM seat_assignments sa
JOIN passengers p ON sa.passenger_id = p.passenger_id
JOIN seats s ON sa.seat_id = s.seat_id
WHERE p.ticket_id = @ticket1;

-- User 2 books PNR002 (Train 1, Coach C1, Seats 10, 11) - BOARDED
INSERT INTO tickets (pnr, user_id, train_id, journey_date, status) 
VALUES ('PNR002', 2, 1, '2026-02-01', 'BOOKED');

SET @ticket2 = LAST_INSERT_ID();

INSERT INTO passengers (ticket_id, name, age, gender) VALUES
(@ticket2, 'Rahul Singh', 28, 'M'),
(@ticket2, 'Sneha Singh', 26, 'F');

INSERT INTO seat_assignments (passenger_id, seat_id)
SELECT passenger_id, seat_id FROM passengers p, seats s 
WHERE p.ticket_id = @ticket2 AND s.coach_id = 1 AND s.seat_number = (
    CASE p.name 
        WHEN 'Rahul Singh' THEN 10 
        WHEN 'Sneha Singh' THEN 11
    END
);

INSERT INTO seat_occupancy (seat_id, passenger_id, from_station_id, to_station_id, journey_date, status)
SELECT s.seat_id, p.passenger_id, 1, 5, '2026-02-01', 'BOARDED'
FROM seat_assignments sa
JOIN passengers p ON sa.passenger_id = p.passenger_id
JOIN seats s ON sa.seat_id = s.seat_id
WHERE p.ticket_id = @ticket2;
`;

fs.writeFileSync(OUTPUT_FILE, sql);
console.log('Seed file generated: ' + OUTPUT_FILE);
