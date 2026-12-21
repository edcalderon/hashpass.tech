declare const $app: any;
declare const $config: any;
declare const sst: any;

function getInfraTarget() {
  const value = process.env.HASHPASS_INFRA_TARGET?.trim().toLowerCase();

  if (value !== "club-docs") {
    throw new Error(
      "The BSL SST web environment is retired. Set HASHPASS_INFRA_TARGET=club-docs for the remaining documentation site."
    );
  }

  return value;
}

export default $config({
  app(input: { stage: string }) {
    const target = process.env.HASHPASS_INFRA_TARGET?.trim().toLowerCase();

    return {
      name: target === "club-docs" ? "hashpass-club-docs" : "hashpass-bsl-retired",
      home: "aws",
      providers: {
        aws: {
          region: "us-east-2",
        },
      },
      removal: input.stage === "production" ? "retain" : "remove",
    };
  },
  async run() {
    const target = getInfraTarget();

    if ($app.stage !== "production") {
      throw new Error("The club-docs infra target only supports the production stage.");
    }

    const { CLUB_DOCS_HOST_REWRITE, CLUB_SITE_ALIASES, CLUB_SITE_BUILD_OUTPUT, CLUB_SITE_DOMAIN, CLUB_SITE_ENV } =
      await import("./src/club-docs.js");

    new sst.aws.StaticSite("club-site", {
      path: "../..",
      domain: {
        name: CLUB_SITE_DOMAIN,
        aliases: [...CLUB_SITE_ALIASES],
        dns: sst.aws.dns({ override: true }),
      },
      build: {
        command: "CI=1 pnpm --filter @hashpass/infra run build:club-docs-site",
        output: CLUB_SITE_BUILD_OUTPUT,
      },
      environment: CLUB_SITE_ENV,
      edge: {
        viewerRequest: {
          injection: CLUB_DOCS_HOST_REWRITE,
        },
      },
    });

    return {
      stage: $app.stage,
      target,
      siteDomain: CLUB_SITE_DOMAIN,
      aliases: [...CLUB_SITE_ALIASES],
    };
  },
});
