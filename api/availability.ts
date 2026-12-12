interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

interface AvailabilityPayload {
  active: boolean;
  statement: string;
  responseNote: string;
  updatedAt?: string;
}

const DEFAULT_AVAILABILITY: AvailabilityPayload = {
  active: true,
  statement:
    'Open for Software Engineering roles, freelance builds & creative product collaborations.',
  responseNote: 'Direct response via email or LinkedIn.',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const edgeConfigId = process.env.EDGE_CONFIG_ID;
  const edgeConfigToken = process.env.EDGE_CONFIG_TOKEN;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (req.method === 'GET') {
    if (!edgeConfigId || !edgeConfigToken) {
      return res.status(200).json({
        ...DEFAULT_AVAILABILITY,
        source: 'default',
        cloudWriteConfigured: false,
      });
    }

    try {
      const response = await fetch(
        `https://edge-config.vercel.com/${edgeConfigId}/item/availability?token=${edgeConfigToken}`,
        { cache: 'no-store' }
      );

      if (!response.ok) {
        return res.status(200).json({
          ...DEFAULT_AVAILABILITY,
          source: 'fallback',
          cloudWriteConfigured: Boolean(
            process.env.ADMIN_PASSCODE && process.env.VERCEL_API_TOKEN
          ),
        });
      }

      const data = (await response.json()) as Partial<AvailabilityPayload>;
      return res.status(200).json({
        active: typeof data.active === 'boolean' ? data.active : true,
        statement:
          typeof data.statement === 'string' && data.statement.trim()
            ? data.statement
            : DEFAULT_AVAILABILITY.statement,
        responseNote:
          typeof data.responseNote === 'string' && data.responseNote.trim()
            ? data.responseNote
            : DEFAULT_AVAILABILITY.responseNote,
        updatedAt: data.updatedAt,
        source: 'edge-config',
        cloudWriteConfigured: Boolean(
          process.env.ADMIN_PASSCODE && process.env.VERCEL_API_TOKEN
        ),
      });
    } catch {
      return res.status(200).json({
        ...DEFAULT_AVAILABILITY,
        source: 'fallback',
        cloudWriteConfigured: false,
      });
    }
  }

  if (req.method === 'POST') {
    const adminPasscode = process.env.ADMIN_PASSCODE;
    const vercelApiToken = process.env.VERCEL_API_TOKEN;

    if (!adminPasscode || !vercelApiToken || !edgeConfigId) {
      return res.status(503).json({
        error:
          'Cloud admin writes require ADMIN_PASSCODE and VERCEL_API_TOKEN environment variables in Vercel.',
      });
    }

    const body = (
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    ) as {
      passcode?: string;
      active?: boolean;
      statement?: string;
      responseNote?: string;
    };

    if (!body.passcode || body.passcode !== adminPasscode) {
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }

    const nextValue: AvailabilityPayload = {
      active: Boolean(body.active),
      statement:
        typeof body.statement === 'string' && body.statement.trim()
          ? body.statement.trim().slice(0, 220)
          : DEFAULT_AVAILABILITY.statement,
      responseNote:
        typeof body.responseNote === 'string' && body.responseNote.trim()
          ? body.responseNote.trim().slice(0, 140)
          : DEFAULT_AVAILABILITY.responseNote,
      updatedAt: new Date().toISOString(),
    };

    const teamQuery = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';
    const patchRes = await fetch(
      `https://api.vercel.com/v1/edge-config/${edgeConfigId}/items${teamQuery}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${vercelApiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: [
            {
              operation: 'upsert',
              key: 'availability',
              value: nextValue,
            },
          ],
        }),
      }
    );

    if (!patchRes.ok) {
      const detail = await patchRes.text();
      return res.status(502).json({
        error: 'Failed to update Vercel Edge Config.',
        detail: detail.slice(0, 250),
      });
    }

    return res.status(200).json({
      ...nextValue,
      source: 'edge-config',
      cloudWriteConfigured: true,
    });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
