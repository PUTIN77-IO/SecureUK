<?php
declare(strict_types=1);

function securecheck_database(): PDO
{
    static $database;
    if ($database instanceof PDO) {
        return $database;
    }

    if (!in_array('sqlite', PDO::getAvailableDrivers(), true)) {
        throw new RuntimeException('The PHP PDO SQLite extension is required.');
    }

    $path = securecheck_config()['database_path'];
    $directory = dirname($path);
    if (!is_dir($directory) && !mkdir($directory, 0750, true) && !is_dir($directory)) {
        throw new RuntimeException('The SecureCheck database directory could not be created.');
    }

    $database = new PDO('sqlite:' . $path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $database->exec(
        'CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference TEXT NOT NULL,
            checked_at TEXT NOT NULL,
            tool TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            lottery_provider TEXT,
            lottery_draw_date TEXT,
            lottery_ticket TEXT,
            finance_mfa TEXT,
            finance_alerts TEXT,
            finance_freeze TEXT,
            consent INTEGER NOT NULL,
            created_at TEXT NOT NULL
        )'
    );

    return $database;
}

function securecheck_submission_text(mixed $value): string
{
    if (is_string($value) || is_int($value) || is_float($value) || is_bool($value)) {
        return (string) $value;
    }

    return '';
}

function securecheck_save_submission(array $body): void
{
    $lottery = is_array($body['lottery'] ?? null) ? $body['lottery'] : [];
    $finance = is_array($body['finance'] ?? null) ? $body['finance'] : [];

    $statement = securecheck_database()->prepare(
        'INSERT INTO submissions (
            reference, checked_at, tool, phone, email,
            lottery_provider, lottery_draw_date, lottery_ticket,
            finance_mfa, finance_alerts, finance_freeze, consent, created_at
        ) VALUES (
            :reference, :checked_at, :tool, :phone, :email,
            :lottery_provider, :lottery_draw_date, :lottery_ticket,
            :finance_mfa, :finance_alerts, :finance_freeze, :consent, :created_at
        )'
    );

    $statement->execute([
        ':reference' => securecheck_submission_text($body['reference'] ?? ''),
        ':checked_at' => securecheck_submission_text($body['checkedAt'] ?? gmdate('c')),
        ':tool' => securecheck_submission_text($body['tool'] ?? ''),
        ':phone' => securecheck_submission_text($body['phone'] ?? ''),
        ':email' => securecheck_submission_text($body['email'] ?? ''),
        ':lottery_provider' => securecheck_submission_text($lottery['provider'] ?? ''),
        ':lottery_draw_date' => securecheck_submission_text($lottery['drawDate'] ?? ''),
        ':lottery_ticket' => securecheck_submission_text($lottery['ticket'] ?? ''),
        ':finance_mfa' => securecheck_submission_text($finance['mfa'] ?? ''),
        ':finance_alerts' => securecheck_submission_text($finance['alerts'] ?? ''),
        ':finance_freeze' => securecheck_submission_text($finance['freeze'] ?? ''),
        ':consent' => ($body['consent'] ?? false) === true ? 1 : 0,
        ':created_at' => gmdate('c'),
    ]);
}

function securecheck_list_submissions(): array
{
    return securecheck_database()
        ->query(
            'SELECT
                id,
                reference,
                checked_at AS checkedAt,
                tool,
                phone,
                email,
                lottery_provider AS lotteryProvider,
                lottery_draw_date AS lotteryDrawDate,
                lottery_ticket AS lotteryTicket,
                finance_mfa AS financeMfa,
                finance_alerts AS financeAlerts,
                finance_freeze AS financeFreeze,
                consent,
                created_at AS createdAt
            FROM submissions
            ORDER BY id DESC'
        )
        ->fetchAll();
}
