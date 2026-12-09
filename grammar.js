/**
 * Tree-sitter grammar for the Athena DSL (.ath).
 * Mirrors Athena/src/athena/parser/grammar.pest: change both together.
 */
module.exports = grammar({
  name: "athena",

  extras: ($) => [/\s/, $.comment],

  // Keywords are extracted from identifiers, so `TO` or `END` never lex as a name.
  word: ($) => $.identifier,

  rules: {
    source_file: ($) =>
      seq(
        optional($.deployment_section),
        optional($.environment_section),
        optional($.services_section),
      ),

    deployment_section: ($) => seq($.deployment_id, optional($.version_id)),
    deployment_id: ($) => seq("DEPLOYMENT-ID", $.identifier),
    version_id: ($) => seq("VERSION-ID", $.version),

    environment_section: ($) =>
      seq("ENVIRONMENT", "SECTION", repeat(choice($.network_name, $.volume_def))),
    network_name: ($) =>
      seq("NETWORK-NAME", $.identifier, repeat($._network_option)),
    _network_option: ($) =>
      choice(
        seq("DRIVER", $.network_driver),
        seq(choice("ATTACHABLE", "ENCRYPTED", "INGRESS"), $.boolean),
      ),
    network_driver: (_) => choice("BRIDGE", "OVERLAY", "HOST", "NONE"),
    volume_def: ($) => seq("VOLUME", $.identifier),

    services_section: ($) => seq("SERVICES", "SECTION", repeat($.service)),
    service: ($) =>
      seq("SERVICE", field("name", $.identifier), repeat($._service_item), "END", "SERVICE"),

    _service_item: ($) =>
      choice(
        $.image_id,
        $.port_mapping,
        $.env_variable,
        $.command,
        $.volume_mapping,
        $.depends_on,
        $.health_check,
        $.restart_policy,
        $.resource_limits,
        $.build_args,
        $.build_context,
        $.replicas,
        $.update_config,
        $.swarm_labels,
      ),

    image_id: ($) => seq("IMAGE-ID", $.string),
    port_mapping: ($) =>
      seq("PORT-MAPPING", $.number, "TO", $.number, optional(seq("(", $.protocol, ")"))),
    protocol: (_) => choice("tcp", "udp"),
    env_variable: ($) => seq("ENV-VARIABLE", choice($.template_var, $.string)),
    command: ($) => seq("COMMAND", $.string),
    volume_mapping: ($) =>
      seq(
        "VOLUME-MAPPING",
        $.string,
        "TO",
        $.string,
        optional(seq("(", $.volume_option, repeat(seq(",", $.volume_option)), ")")),
      ),
    volume_option: (_) => choice("ro", "rw", "z", "Z"),
    depends_on: ($) => seq("DEPENDS-ON", $.identifier),
    health_check: ($) => seq("HEALTH-CHECK", $.string),
    restart_policy: ($) => seq("RESTART-POLICY", $.restart_value),
    restart_value: (_) => choice("always", "unless-stopped", "on-failure", "no"),
    resource_limits: ($) => seq("RESOURCE-LIMITS", "CPU", $.string, "MEMORY", $.string),
    build_args: ($) => seq("BUILD-ARGS", repeat1($.kv_pair)),
    build_context: ($) => seq("BUILD-CONTEXT", $.string),

    replicas: ($) => seq("REPLICAS", $.number),
    update_config: ($) => seq("UPDATE-CONFIG", repeat1($._update_option)),
    _update_option: ($) =>
      choice(
        seq("PARALLELISM", $.number),
        seq(choice("DELAY", "MONITOR"), $.duration),
        seq("FAILURE-ACTION", $.failure_action),
        seq("MAX-FAILURE-RATIO", $.decimal),
      ),
    failure_action: (_) => choice("CONTINUE", "PAUSE", "ROLLBACK"),
    swarm_labels: ($) => seq("SWARM-LABELS", repeat1($.kv_pair)),
    kv_pair: ($) => seq(field("key", $.identifier), "=", field("value", $.string)),

    identifier: (_) => /[A-Za-z_][A-Za-z0-9_-]*/,
    // Quoted, or unquoted up to the next whitespace (`nginx:alpine`).
    string: (_) => token(choice(/"[^"]*"/, /[^\s"]\S*/)),
    // Beats `string`, which matches `{{X}}` at the same length.
    template_var: (_) => token(prec(1, /\{\{[A-Za-z_][A-Za-z0-9_-]*\}\}/)),
    boolean: (_) => choice("TRUE", "FALSE"),
    number: (_) => /\d+/,
    decimal: (_) => /\d+(\.\d+)?/,
    duration: (_) => /\d+[smh]/,
    version: (_) => /\d+\.\d+(\.\d+)?/,

    // Beats an unquoted `string` such as `/*x*/` or `//x`.
    comment: (_) =>
      token(prec(2, choice(/\/\/[^\n]*/, /\/\*[^*]*\*+([^/*][^*]*\*+)*\//))),
  },
});
