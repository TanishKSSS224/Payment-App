import { sql } from './configs/neon.js'

// Allowed order statuses

const statuses = [

    'ALL',

    'PENDING',

    'PROCESSING',

    'SUCCESS',

    'FAILED',

    'CANCELLED',

    'REFUNDED'

]

// =======================================
// DASHBOARD CONTROLLER
// =======================================

export async function dashboard(req, res, next) {

    try {

        // Read query parameters

        const {

            search = '',

            status = 'ALL',

            page = '1'

        } = req.query

        // Validate query parameters

        if (

            typeof search !== 'string' ||

            search.length > 60 ||

            !statuses.includes(status) ||

            typeof page !== 'string' ||

            !/^[1-9][0-9]{0,6}$/.test(page)

        ) {

            return res.status(400).json({

                success: false,

                message: 'Invalid search, status or page.'

            })

        }

        // Pagination configuration

        const size = 5

        const offset = (Number(page) - 1) * size

        // Fetch dashboard data

        const [row] = await sql`

            WITH matches AS (

                SELECT

                    id,

                    quantity,

                    total_paise,

                    status,

                    created_at

                FROM public.sandbox_orders

                WHERE (

                    ${status}::text = 'ALL'

                    OR status = ${status}

                )

                AND strpos(

                    lower(id),

                    lower(${search.trim()}::text)

                ) > 0

            ),

            recent AS (

                SELECT

                    id,

                    quantity,

                    total_paise AS "totalPaise",

                    status,

                    created_at AS "createdAt"

                FROM matches

                ORDER BY created_at DESC, id DESC

                LIMIT ${size}

                OFFSET ${offset}

            )

            SELECT

                COUNT(*) AS total,

                COUNT(*) FILTER (

                    WHERE status = 'PENDING'

                ) AS pending,

                COALESCE(

                    SUM(total_paise), 0

                ) AS value,

                COALESCE(

                    SUM(total_paise) FILTER (

                        WHERE status = 'SUCCESS'

                    ), 0

                ) AS paid,

                (

                    SELECT COALESCE(

                        json_agg(

                            r ORDER BY

                            r."createdAt" DESC,

                            r.id DESC

                        ),

                        '[]'::json

                    )

                    FROM recent r

                ) AS orders

            FROM matches

        `

        // Send response

        return res.status(200).json({

            success: true,

            total: Number(row.total),

            pending: Number(row.pending),

            valuePaise: Number(row.value),

            paidPaise: Number(row.paid),

            orders: row.orders,

            page: Number(page),

            limit: size,

            pages: Math.max(

                1,

                Math.ceil(Number(row.total) / size)

            )

        })

    } catch (error) {

        console.error(

            'Dashboard error:',

            error.code || error.name

        )

        next(error)

    }

}